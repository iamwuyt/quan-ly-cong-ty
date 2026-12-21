-- =====================================================================
-- Tách khối dữ liệu chung (bảng kv, khóa main/big) thành TỪNG DÒNG.
--
-- Trước đây cả công ty dùng chung một khối JSON lớn: ai lưu cũng ghi lại
-- cả khối, nên sửa chỗ này dễ làm mất chỗ kia. Từ bản này:
--   * Mỗi việc, mỗi nhân viên, mỗi tài khoản, mỗi thông báo... là một dòng
--     riêng trong bảng qrows. App chỉ gửi những dòng mình vừa sửa.
--   * Mỗi dòng có số phiên bản (rev). Ghi chỉ thành công nếu dòng trên máy chủ
--     vẫn là bản mình đã thấy; nếu người khác vừa sửa đúng dòng đó thì app
--     tự gộp rồi gửi lại. Sửa dòng khác nhau không bao giờ đụng nhau.
--   * Khối kv main/big vẫn được giữ, máy chủ tự dựng lại sau mỗi lần ghi,
--     để chatbot, sao lưu/khôi phục, đặt lại và app bản cũ vẫn chạy như cũ.
--     App bản cũ ghi cả khối vào kv thì máy chủ tự tách thành từng dòng.
--
-- Chạy được nhiều lần (idempotent). Quay lại như cũ: xem quay-lai-tach-tung-dong.sql
-- =====================================================================

-- 0) Sao lưu nguyên trạng bảng kv trước khi đổi (chỉ tạo lần đầu)
create table if not exists public.kv_saoluu_truoc_tach as
  select key, value, updated_at, now() as saoluu_luc from public.kv where key in ('main','big');
alter table public.kv_saoluu_truoc_tach enable row level security;

-- 1) Bảng từng dòng
create sequence if not exists public.qrows_rev_seq;
create table if not exists public.qrows (
  c   text not null,               -- phần dữ liệu: TASKS, ACC, NOTIF, nid...
  k1  text not null default '',    -- khóa cấp 1: id việc, tên đăng nhập...
  k2  text not null default '',    -- khóa cấp 2: mục trong danh sách của từng người (NOTIF, NOTES, PLAN)
  v   jsonb,                       -- nội dung dòng (null khi đã xóa)
  o   double precision not null default 0,  -- thứ tự trong danh sách
  rev bigint not null,             -- số phiên bản, tăng dần toàn hệ thống
  del boolean not null default false,       -- đã xóa (giữ lại để máy khác biết mà xóa theo)
  at  timestamptz not null default now(),
  by  text,
  primary key (c, k1, k2)
);
create index if not exists qrows_rev_idx on public.qrows (rev);
create table if not exists public.qmeta (k text primary key, n bigint not null default 0);
insert into public.qmeta (k, n) values ('purged', 0) on conflict do nothing;

alter table public.qrows enable row level security;
alter table public.qmeta enable row level security;
drop policy if exists qrows_sel on public.qrows;
create policy qrows_sel on public.qrows for select to authenticated using (public.is_member());
-- không có quyền ghi trực tiếp: mọi thay đổi đi qua hàm qlct_push (có kiểm tra phiên bản)

-- 2) Cách tách: phần nào là danh sách, phần nào là bảng theo khóa
create or replace function public.qlct_kind(c text) returns text
language sql immutable set search_path = public as $$
  select case
    when c in ('TASKS','POSTS','QT','NOTICES','DELEG','REQS','WREP','EVENTS','DRAFTS','LOG','AILOGS','PWLOG','HAND','FIELD') then 'L'
    when c in ('NOTIF','NOTES','PLAN') then 'ML'
    when c in ('ACC','PEOPLE','PERM','LUNCH','TOOLP','DOCP','AIRULES','AISUM','AIUSE','NUDGE','PRIO','SET','BASE','ONT0') then 'M'
    else 'W' end
$$;
create or replace function public.qlct_blob(c text) returns text
language sql immutable set search_path = public as $$
  select case when c in ('HAND','hdid','FIELD','fid') then 'big' else 'main' end
$$;

-- Các dòng mong muốn cho một khối JSON (dùng khi tách khối kv cũ / app bản cũ / khôi phục sao lưu).
-- Mục trong danh sách: có id thì khóa là '#id'; không có id thì dùng lại khóa của dòng cùng nội dung đang có,
-- nếu chưa có thì 'h' + md5(nội dung).
create or replace function public.qlct_want(blob jsonb) returns table (c text, k1 text, k2 text, v jsonb, o double precision)
language sql stable set search_path = public as $$
with top as (
  select e.key as kk, e.value as val, public.qlct_kind(e.key) as kind from jsonb_each(coalesce(blob, '{}'::jsonb)) e
),
whole as (
  select kk, ''::text as a, ''::text as b, val, 0::double precision as oo from top
  where kind = 'W' or (kind in ('M','ML') and jsonb_typeof(val) <> 'object') or (kind = 'L' and jsonb_typeof(val) <> 'array')
),
mrows as (
  select t.kk, e.key as a, ''::text as b, e.value as val, 0::double precision as oo
  from top t, jsonb_each(t.val) e where t.kind = 'M' and jsonb_typeof(t.val) = 'object' and e.key <> ''
),
mlsub as (
  select t.kk, e.key as sub, e.value as sv from top t, jsonb_each(t.val) e where t.kind = 'ML' and jsonb_typeof(t.val) = 'object' and e.key <> ''
),
mlmark as (
  select kk, sub as a, ''::text as b, case when jsonb_typeof(sv) = 'array' then '[]'::jsonb else sv end as val, 0::double precision as oo from mlsub
),
elems as (
  select t.kk, ''::text as sub, x.e, x.i from top t, jsonb_array_elements(t.val) with ordinality x(e, i)
  where t.kind = 'L' and jsonb_typeof(t.val) = 'array'
  union all
  select s.kk, s.sub, x.e, x.i from mlsub s, jsonb_array_elements(s.sv) with ordinality x(e, i) where jsonb_typeof(s.sv) = 'array'
),
idk as (
  select el.*, case when jsonb_typeof(el.e) = 'object' and jsonb_typeof(el.e -> 'id') in ('number','string') then '#' || (el.e ->> 'id') end as idkey
  from elems el
),
idr as (
  select idk.*, case when idkey is null then 0 else row_number() over (partition by kk, sub, idkey order by i) end as idn from idk
),
byid as (select kk, sub, e, i, idkey as key from idr where idkey is not null and idn = 1),
noid as (
  select kk, sub, e, i, row_number() over (partition by kk, sub, e order by i) as rn from idr where idkey is null or idn > 1
),
exr as (
  select q.c as kk,
         case when public.qlct_kind(q.c) = 'L' then '' else q.k1 end as sub,
         case when public.qlct_kind(q.c) = 'L' then q.k1 else q.k2 end as key,
         q.v,
         row_number() over (partition by q.c, case when public.qlct_kind(q.c) = 'L' then '' else q.k1 end, q.v order by q.o, q.k1, q.k2) as rn
  from public.qrows q
  where not q.del
    and ((public.qlct_kind(q.c) = 'L' and q.k2 = '' and q.k1 <> '' and left(q.k1, 1) <> '#')
      or (public.qlct_kind(q.c) = 'ML' and q.k2 <> '' and left(q.k2, 1) <> '#'))
),
bycontent as (
  select n.kk, n.sub, n.e, n.i, coalesce(x.key, 'h' || md5(n.e::text) || '~' || n.rn) as key
  from noid n left join exr x on x.kk = n.kk and x.sub = n.sub and x.v = n.e and x.rn = n.rn
),
lrows as (
  select kk, case when sub = '' then key else sub end as a, case when sub = '' then '' else key end as b, e as val, (i * 1024)::double precision as oo
  from (select * from byid union all select * from bycontent) z
)
select * from whole union all select * from mrows union all select * from mlmark union all select * from lrows
$$;

-- Dựng lại khối JSON (main hoặc big) từ các dòng
create or replace function public.qlct_compose(which text) returns jsonb
language sql stable set search_path = public as $$
with r as (select * from public.qrows where not del and public.qlct_blob(c) = which),
cs as (
  select distinct c from r
  union
  select x from unnest(array['TASKS','POSTS','QT','NOTICES','DELEG','REQS','WREP','EVENTS','DRAFTS','LOG','AILOGS','PWLOG','HAND','FIELD',
                             'NOTIF','NOTES','PLAN',
                             'ACC','PEOPLE','PERM','LUNCH','TOOLP','DOCP','AIRULES','AISUM','AIUSE','NUDGE','PRIO','SET','BASE','ONT0']) x
  where public.qlct_blob(x) = which
),
val as (
  select cs.c, coalesce(
    (select r.v from r where r.c = cs.c and r.k1 = '' and r.k2 = ''),
    case public.qlct_kind(cs.c)
      when 'M' then (select coalesce(jsonb_object_agg(r.k1, r.v), '{}'::jsonb) from r where r.c = cs.c and r.k1 <> '' and r.k2 = '')
      when 'L' then (select coalesce(jsonb_agg(r.v order by r.o, r.k1), '[]'::jsonb) from r where r.c = cs.c and r.k1 <> '' and r.k2 = '')
      when 'ML' then (
        select coalesce(jsonb_object_agg(s.k1, s.val), '{}'::jsonb) from (
          select r.k1,
                 case when bool_or(r.k2 = '' and jsonb_typeof(r.v) <> 'array') then (array_agg(r.v) filter (where r.k2 = ''))[1]
                      else coalesce(jsonb_agg(r.v order by r.o, r.k2) filter (where r.k2 <> ''), '[]'::jsonb) end as val
          from r where r.c = cs.c and r.k1 <> '' group by r.k1) s)
    end) as v
  from cs
)
select coalesce(jsonb_object_agg(c, v) filter (where v is not null), '{}'::jsonb) from val
$$;

-- Ghi một khối JSON đầy đủ thành từng dòng: chỉ ghi dòng khác đi, dòng không còn thì đánh dấu xóa.
create or replace function public.qlct_explode(which text, blob jsonb, who text) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  perform pg_advisory_xact_lock(731100);
  with w as materialized (select * from public.qlct_want(blob) w where public.qlct_blob(w.c) = which),
  up as (
    insert into public.qrows as q (c, k1, k2, v, o, rev, del, at, by)
    select w.c, w.k1, w.k2, w.v, w.o, nextval('public.qrows_rev_seq'), false, now(), who
    from w left join public.qrows q2 on q2.c = w.c and q2.k1 = w.k1 and q2.k2 = w.k2
    where q2.c is null or q2.del or q2.v is distinct from w.v or q2.o <> w.o
    on conflict (c, k1, k2) do update set v = excluded.v, o = excluded.o, rev = excluded.rev, del = false, at = excluded.at, by = excluded.by
    returning 1
  ),
  gone as (
    update public.qrows q set del = true, v = null, rev = nextval('public.qrows_rev_seq'), at = now(), by = who
    where not q.del and public.qlct_blob(q.c) = which
      and not exists (select 1 from w where w.c = q.c and w.k1 = q.k1 and w.k2 = q.k2)
    returning 1
  )
  select (select count(*) from up) + (select count(*) from gone) into n;
  return n;
end $$;

-- Ghi bản dựng lại vào kv (để chatbot, sao lưu, app bản cũ đọc được)
create or replace function public.qlct_mirror(which text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('qlct.mirror', '1', true);
  insert into public.kv (key, value, updated_at) values (which, public.qlct_compose(which), clock_timestamp())
  on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
  perform set_config('qlct.mirror', '', true);
end $$;

-- 3) Hàm app gọi để ghi: ch = [{c,k1,k2,v,o,r,d}], r = số phiên bản mình đã thấy (0 nếu dòng mới),
--    d = true để xóa. Dòng nào trên máy chủ đã khác r thì KHÔNG ghi, trả về trong "bad" để app gộp.
--    Trả về các dòng thay đổi kể từ "since" (kể cả của người khác) để app cập nhật.
create or replace function public.qlct_push(ch jsonb, since bigint default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  who text := public.my_user();
  x jsonb; cc text; a text; b text; cur_rev bigint; cur_del boolean; have boolean; curr bigint;
  bad jsonb := '[]'::jsonb; t_main boolean := false; t_big boolean := false;
begin
  if who is null then raise exception 'Chưa đăng nhập hoặc tài khoản bị khóa' using errcode = '42501'; end if;
  if jsonb_typeof(ch) <> 'array' then raise exception 'ch phải là danh sách'; end if;
  -- khóa theo thứ tự cố định (kv big, kv main, rồi khóa ghi chung) để không kẹt với app bản cũ
  perform 1 from public.kv where key in ('big','main') order by key for update;
  perform pg_advisory_xact_lock(731100);
  for x in select value from jsonb_array_elements(ch) loop
    cc := x ->> 'c'; a := coalesce(x ->> 'k1', ''); b := coalesce(x ->> 'k2', '');
    if cc is null or cc = '' then continue; end if;
    select q.rev, q.del into cur_rev, cur_del from public.qrows q where q.c = cc and q.k1 = a and q.k2 = b for update;
    have := found;
    curr := case when not have or cur_del then 0 else cur_rev end;
    if curr <> coalesce((x ->> 'r')::bigint, 0) then
      bad := bad || jsonb_build_array(jsonb_build_object('c', cc, 'k1', a, 'k2', b));
      continue;
    end if;
    if coalesce((x ->> 'd')::boolean, false) then
      if have and not cur_del then
        update public.qrows set del = true, v = null, rev = nextval('public.qrows_rev_seq'), at = now(), by = who
        where c = cc and k1 = a and k2 = b;
      else continue; end if;
    else
      insert into public.qrows (c, k1, k2, v, o, rev, del, at, by)
      values (cc, a, b, x -> 'v', coalesce((x ->> 'o')::double precision, 0), nextval('public.qrows_rev_seq'), false, now(), who)
      on conflict (c, k1, k2) do update set v = excluded.v, o = excluded.o, rev = excluded.rev, del = false, at = excluded.at, by = excluded.by;
    end if;
    if public.qlct_blob(cc) = 'big' then t_big := true; else t_main := true; end if;
  end loop;
  if t_main then perform public.qlct_mirror('main'); end if;
  if t_big then perform public.qlct_mirror('big'); end if;
  -- dọn dòng đã xóa quá 30 ngày (thỉnh thoảng)
  if random() < 0.02 then
    update public.qmeta set n = greatest(n, coalesce((select max(rev) from public.qrows where del and at < now() - interval '30 days'), 0)) where k = 'purged';
    delete from public.qrows where del and at < now() - interval '30 days';
  end if;
  return jsonb_build_object(
    'bad', bad,
    'rev', coalesce((select max(rev) from public.qrows), 0),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('c', q.c, 'k1', q.k1, 'k2', q.k2, 'v', q.v, 'o', q.o, 'r', q.rev, 'd', q.del) order by q.rev)
                      from public.qrows q where q.rev > coalesce(since, 0)), '[]'::jsonb));
end $$;

-- 4) Hàm app gọi để đọc: since = 0 lấy hết; since > 0 chỉ lấy dòng đổi sau đó (kể cả dòng đã xóa).
--    Nếu máy này lâu quá không đồng bộ (dòng xóa đã được dọn) thì trả về đầy đủ, full = true.
create or replace function public.qlct_pull(since bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if public.my_user() is null then raise exception 'Chưa đăng nhập hoặc tài khoản bị khóa' using errcode = '42501'; end if;
  return (
    with f as (select coalesce(since, 0) <= 0 or coalesce(since, 0) < (select n from public.qmeta where k = 'purged') as full)
    select jsonb_build_object(
      'full', f.full,
      'rev', coalesce((select max(rev) from public.qrows), 0),
      'rows', coalesce((select jsonb_agg(jsonb_build_object('c', q.c, 'k1', q.k1, 'k2', q.k2, 'v', q.v, 'o', q.o, 'r', q.rev, 'd', q.del) order by q.rev)
                        from public.qrows q where case when f.full then not q.del else q.rev > since end), '[]'::jsonb))
    from f);
end $$;

-- 5) App bản cũ, khôi phục sao lưu, đặt lại: vẫn ghi/xóa cả khối kv → máy chủ tự tách thành từng dòng
create or replace function public.qlct_kv_sync() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('qlct.mirror', true), '') = '1' then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if tg_op = 'DELETE' then
    if old.key in ('main','big') then perform public.qlct_explode(old.key, '{}'::jsonb, coalesce(public.my_user(), 'he-thong')); end if;
    return old;
  end if;
  if new.key in ('main','big') then
    perform public.qlct_explode(new.key, new.value, coalesce(public.my_user(), 'he-thong'));
    new.value := public.qlct_compose(new.key);
  end if;
  return new;
end $$;
drop trigger if exists qlct_kv_sync on public.kv;
create trigger qlct_kv_sync before insert or update or delete on public.kv
  for each row execute function public.qlct_kv_sync();

-- 6) Quyền
revoke all on function public.qlct_want(jsonb) from public, anon, authenticated;
revoke all on function public.qlct_compose(text) from public, anon, authenticated;
revoke all on function public.qlct_explode(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.qlct_mirror(text) from public, anon, authenticated;
revoke all on function public.qlct_kv_sync() from public, anon, authenticated;
revoke all on function public.qlct_push(jsonb, bigint) from public, anon;
revoke all on function public.qlct_pull(bigint) from public, anon;
grant execute on function public.qlct_push(jsonb, bigint) to authenticated;
grant execute on function public.qlct_pull(bigint) to authenticated;
grant select on public.qrows to authenticated;

-- 7) Đổ dữ liệu hiện có vào bảng từng dòng (lần chạy sau chỉ ghi phần khác đi)
select public.qlct_explode(key, value, 'chuyen-doi') from public.kv where key in ('main','big');
