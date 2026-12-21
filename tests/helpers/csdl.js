// Cơ sở dữ liệu Postgres thật (PGlite, chạy trong Node, không cần cài gì thêm) dựng giống Supabase
// ở mức tối thiểu: bảng members, kv, các hàm is_member/my_user, auth.uid(). Rồi chạy đúng file
// migration trong supabase/migrations để kiểm thử phần máy chủ y như khi chạy thật.
const fs = require("fs");
const path = require("path");
const { PGlite } = require("@electric-sql/pglite");

const ROOT = path.resolve(__dirname, "..", "..");
const MIGRATION = path.join(ROOT, "supabase", "migrations", "20261221_tach_tung_dong.sql");

const NEN = `
create role anon; create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table public.members (username text primary key, uid uuid, locked boolean not null default false, role text default 'nhanvien');
create function public.is_member() returns boolean language sql stable security definer set search_path = public as
  $$ select exists(select 1 from public.members m where m.uid = auth.uid() and not m.locked) $$;
create function public.my_user() returns text language sql stable security definer set search_path = public as
  $$ select m.username from public.members m where m.uid = auth.uid() and not m.locked $$;
create table public.kv (key text primary key, value jsonb, updated_at timestamptz default now());
alter table public.kv enable row level security;
insert into public.members (username, uid) values
  ('iamwuyt', '00000000-0000-0000-0000-000000000001'),
  ('tuananh', '00000000-0000-0000-0000-000000000002'),
  ('son',     '00000000-0000-0000-0000-000000000003');
`;

const UID = { iamwuyt: "00000000-0000-0000-0000-000000000001", tuananh: "00000000-0000-0000-0000-000000000002", son: "00000000-0000-0000-0000-000000000003" };

// Tạo CSDL mới. kv: { main: {...}, big: {...} } là dữ liệu có sẵn TRƯỚC khi chạy migration (giống dữ liệu thật hiện nay).
async function taoCSDL({ kv = {}, migrate = true } = {}) {
  const db = new PGlite();
  await db.exec(NEN);
  for (const [k, v] of Object.entries(kv)) {
    await db.query("insert into public.kv (key, value, updated_at) values ($1, $2, $3)", [k, JSON.stringify(v), "2026-12-01T00:00:00Z"]);
  }
  if (migrate) await db.exec(fs.readFileSync(MIGRATION, "utf8"));
  // Chạy một câu lệnh với tư cách một người dùng (giống gọi qua PostgREST có đăng nhập)
  // Các lời gọi chạy lần lượt (giống mỗi yêu cầu PostgREST là một giao dịch riêng), không chen nhau đổi người dùng.
  let hàngĐợi = Promise.resolve();
  db.as = (user, sql, params = []) => {
    const run = async () => {
      await db.query("select set_config('test.uid', $1, false)", [user ? UID[user] : ""]);
      try {
        return await db.query(sql, params);
      } finally {
        await db.query("select set_config('test.uid', '', false)");
      }
    };
    const p = hàngĐợi.then(run, run);
    hàngĐợi = p.catch(() => {});
    return p;
  };
  db.push = async (user, ch, since = 0) => (await db.as(user, "select public.qlct_push($1::jsonb, $2) as r", [JSON.stringify(ch), since])).rows[0].r;
  db.pull = async (user, since = 0) => (await db.as(user, "select public.qlct_pull($1) as r", [since])).rows[0].r;
  db.kv = async (key) => {
    const r = await db.query("select value, updated_at from public.kv where key = $1", [key]);
    return r.rows[0] || null;
  };
  db.migrate = () => db.exec(fs.readFileSync(MIGRATION, "utf8"));
  return db;
}

module.exports = { taoCSDL, UID, MIGRATION };
