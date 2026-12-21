// Kiểm tra các file đi kèm: manifest cài app, biểu tượng, ảnh, file được trang tham chiếu.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { ROOT, read } = require("../helpers/source");

// Lỗi đã biết, ghi lại để sửa sau (không chặn kiểm thử). Sửa xong thì xóa dòng tương ứng.
// Ảnh đàn cò trang trí ngày lễ (hol.js / index.html) trỏ tới file chưa có trong repo.
const KNOWN_MISSING = ["index.html -> vn-co0.webp", "index.html -> vn-co2.webp"];

const exists = (p) => fs.existsSync(path.join(ROOT, p.replace(/^\//, "")));

test("manifest.webmanifest là JSON hợp lệ và có đủ thông tin để cài app", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  for (const k of ["name", "short_name", "start_url", "display", "icons"]) assert.ok(m[k], `thiếu "${k}"`);
  assert.ok(m.icons.length > 0);
  for (const ic of m.icons) assert.ok(exists(ic.src), `không có file biểu tượng ${ic.src}`);
});

function missingRefs() {
  const missing = [];
  for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith(".html"))) {
    const html = read(f);
    // chỉ lấy đường dẫn cố định, bỏ qua link ngoài, data:, và chuỗi ghép trong JS
    const re = /\s(?:href|src)="([^"'+${}<>]+)"/g;
    let m;
    while ((m = re.exec(html))) {
      const u = m[1].split(/[?#]/)[0];
      if (!u || /^(https?:|data:|mailto:|tel:|javascript:|blob:|\/\/)/i.test(u)) continue;
      if (!exists(u)) missing.push(`${f} -> ${u}`);
    }
  }
  return missing;
}

test("các file mà trang tham chiếu trực tiếp (href/src) đều có trong repo", () => {
  const fresh = missingRefs().filter((x) => !KNOWN_MISSING.includes(x));
  assert.deepStrictEqual(fresh, [], "trang trỏ tới file không có trong repo");
});

test("LỖI ĐÃ BIẾT: thiếu ảnh vn-co0.webp, vn-co2.webp", { todo: "thêm 2 ảnh vào repo hoặc bỏ tham chiếu" }, () => {
  assert.deepStrictEqual(missingRefs().filter((x) => KNOWN_MISSING.includes(x)), []);
});

test("index.html đăng ký đúng service worker và file sw.js có tồn tại", () => {
  assert.ok(exists("sw.js"));
  assert.match(read("index.html"), /serviceWorker\.register\(\s*["']\/?sw\.js/);
});

test("trang quản lý không chứa mật khẩu mặc định viết sẵn trong code", () => {
  for (const f of ["index.html", "app2.js"]) {
    assert.doesNotMatch(read(f), /pass\s*:\s*["']demo123["']/, f + " còn mật khẩu mặc định");
  }
});
