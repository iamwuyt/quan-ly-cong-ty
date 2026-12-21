-- Quay lại cách lưu cũ (một khối kv main/big). Khối kv luôn được máy chủ giữ đúng bản mới nhất,
-- nên chỉ cần gỡ phần tách dòng: app tự nhận ra (không còn hàm qlct_pull) và quay về cách cũ.
-- Không xóa bảng qrows và bảng sao lưu kv_saoluu_truoc_tach để còn đối chiếu; xóa tay khi chắc chắn.
drop trigger if exists qlct_kv_sync on public.kv;
drop function if exists public.qlct_push(jsonb, bigint);
drop function if exists public.qlct_pull(bigint);
drop function if exists public.qlct_kv_sync();
-- Nếu cần lấy lại đúng dữ liệu trước khi chuyển đổi:
--   update public.kv k set value = s.value, updated_at = now() from public.kv_saoluu_truoc_tach s where s.key = k.key;
