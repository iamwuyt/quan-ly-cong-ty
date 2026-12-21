// Kiểm thử các hàm xử lý ngày tháng, chữ, tiền trong index.html (bản người dùng đang chạy).
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");

const SRC = "index.html";
const TODAY = "2026-12-21";
const f = load(SRC, ["addDays", "pad", "dayDiff", "isLate", "fmtDate", "dueText", "pillOf", "esc", "norm", "slug", "whenLbl", "rqMoney"], {
  extra: `var TODAY=${JSON.stringify(TODAY)};`,
});

test("addDays cộng/trừ ngày đúng, kể cả qua tháng, qua năm và năm nhuận", () => {
  assert.strictEqual(f.addDays("2026-12-21", 1), "2026-12-22");
  assert.strictEqual(f.addDays("2026-12-31", 1), "2027-01-01");
  assert.strictEqual(f.addDays("2027-03-01", -1), "2027-02-28");
  assert.strictEqual(f.addDays("2028-02-28", 1), "2028-02-29");
  assert.strictEqual(f.addDays("2026-01-15", -30), "2025-12-16");
});

test("pad thêm số 0 phía trước", () => {
  assert.strictEqual(f.pad(5), "05");
  assert.strictEqual(f.pad(12), "12");
});

test("dayDiff đếm số ngày giữa hai ngày", () => {
  assert.strictEqual(f.dayDiff("2026-12-21", "2026-12-18"), 3);
  assert.strictEqual(f.dayDiff("2026-12-18", "2026-12-21"), -3);
  assert.strictEqual(f.dayDiff("2027-01-01", "2026-12-31"), 1);
});

test("fmtDate hiển thị ngày/tháng", () => {
  assert.strictEqual(f.fmtDate("2026-03-09"), "09/03");
});

test("isLate: chỉ việc mới hoặc đang làm và quá hạn mới tính là trễ", () => {
  assert.strictEqual(f.isLate({ status: "doing", due: "2026-12-20" }), true);
  assert.strictEqual(f.isLate({ status: "new", due: "2026-12-20" }), true);
  assert.strictEqual(f.isLate({ status: "doing", due: TODAY }), false);
  assert.strictEqual(f.isLate({ status: "done", due: "2026-12-01" }), false);
  assert.strictEqual(f.isLate({ status: "review", due: "2026-12-01" }), false);
});

test("dueText và pillOf mô tả đúng trạng thái hạn", () => {
  assert.strictEqual(f.dueText({ status: "doing", due: "2026-12-18" }), "Trễ 3 ngày");
  assert.strictEqual(f.dueText({ status: "done", due: "2026-12-18" }), "Xong");
  assert.strictEqual(f.dueText({ status: "new", due: TODAY }), "Hạn hôm nay");
  assert.strictEqual(f.dueText({ status: "new", due: "2026-12-25" }), "Hạn 25/12");
  assert.deepStrictEqual([...f.pillOf({ status: "doing", due: "2026-12-01" })], ["late", "Trễ hạn"]);
  assert.deepStrictEqual([...f.pillOf({ status: "review", due: "2026-12-30" })], ["soon", "Chờ duyệt"]);
  assert.deepStrictEqual([...f.pillOf({ status: "done", due: "2026-12-01" })], ["ok", "Hoàn thành"]);
});

test("esc chặn chèn mã HTML (chống XSS khi hiển thị dữ liệu người dùng nhập)", () => {
  assert.strictEqual(f.esc('<img src=x onerror="alert(1)">&'), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;");
  assert.strictEqual(f.esc(123), "123");
});

test("norm bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu", () => {
  assert.strictEqual(f.norm("Đặng Văn Ước"), "dang van uoc");
  assert.strictEqual(f.norm("HỢP ĐỒNG"), "hop dong");
});

test("slug tạo mã không dấu, không khoảng trắng", () => {
  assert.strictEqual(f.slug("Nguyễn Thị Đào 2"), "nguyenthidao2");
});

test("whenLbl ghi rõ mốc 'Hôm nay' cũ không còn biết ngày", () => {
  assert.strictEqual(f.whenLbl("Hôm nay 09:30"), "09:30 (không rõ ngày)");
  assert.strictEqual(f.whenLbl("10:00 21/12/2026"), "10:00 21/12/2026");
  assert.strictEqual(f.whenLbl(null), "");
});

test("rqMoney làm tròn và định dạng tiền đồng", () => {
  const s = f.rqMoney(1234567.6);
  assert.match(s, / đ$/);
  assert.strictEqual(s.replace(/\D/g, ""), "1234568");
});
