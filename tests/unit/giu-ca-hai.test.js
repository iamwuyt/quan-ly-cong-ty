// Hai người sửa đúng một ô: bản lưu sau thắng, nhưng app phải nhận ra chỗ trùng để ghi bản của người
// lưu trước vào Nhật ký (không mất dấu). Danh sách như bình luận thì luôn giữ đủ của cả hai.
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");

const f = load("index.html", ["jEq", "jClone", "isObj", "allObjs", "hasIds", "CNTRE", "M3C", "M3P", "m3", "mObj", "mArr", "CNTPAIR", "fixCounters", "qCanon",
  "m3c", "XD_SKIP", "XD_SKIPSEG", "xdWorth", "XD_SEC", "XD_FLD", "xdLabel", "xdShow"]);
const plain = (x) => JSON.parse(JSON.stringify(x));
const task = (o) => Object.assign({ id: 28, who: "Sơn", title: "Bàn giao xe", note: "", status: "doing", cmts: [] }, o);
const blob = (t) => ({ TASKS: [t], nid: 29 });

test("hai người cùng sửa tên một việc: nhận ra chỗ trùng, có đủ cả hai bản", () => {
  const out = f.m3c(blob(task()), blob(task({ title: "Bản của tôi" })), blob(task({ title: "Bản của người kia" })));
  assert.strictEqual(out.v.TASKS[0].title, "Bản của tôi", "bản lưu sau (người đang lưu) thắng");
  const c = plain(out.c);
  assert.strictEqual(c.length, 1);
  assert.deepStrictEqual(c[0].p, ["TASKS", { id: 28 }, "title"]);
  assert.strictEqual(c[0].l, "Bản của tôi");
  assert.strictEqual(c[0].r, "Bản của người kia");
  assert.strictEqual(c[0].b, "Bàn giao xe");
  assert.ok(f.xdWorth(out.c[0]), "phải ghi vào Nhật ký");
});

test("sửa hai ô khác nhau của cùng một việc: gộp cả hai, không báo trùng", () => {
  const out = f.m3c(blob(task()), blob(task({ title: "Tên mới" })), blob(task({ note: "Ghi chú mới" })));
  assert.deepStrictEqual([out.v.TASKS[0].title, out.v.TASKS[0].note], ["Tên mới", "Ghi chú mới"]);
  assert.strictEqual(out.c.length, 0);
});

test("hai người cùng bình luận vào một việc: giữ cả hai bình luận, không báo trùng", () => {
  const a = { who: "Sơn", text: "Đã xong phần 1", when: "09:00" };
  const b = { who: "Tuấn Anh", text: "Nhớ chụp ảnh", when: "09:01" };
  const out = f.m3c(blob(task()), blob(task({ cmts: [a] })), blob(task({ cmts: [b] })));
  const texts = out.v.TASKS[0].cmts.map((x) => x.text).sort();
  assert.deepStrictEqual(texts, ["Nhớ chụp ảnh", "Đã xong phần 1"]);
  assert.strictEqual(out.c.length, 0);
});

test("không ghi Nhật ký với các ô người dùng không trực tiếp sửa (cài đặt giao diện, số đếm, thống kê)", () => {
  assert.strictEqual(f.xdWorth({ p: ["ACC", "hoa", "ui", "bg"], l: 1, r: 2 }), false);
  assert.strictEqual(f.xdWorth({ p: ["ACC", "hoa", "kh", "2026-12-21"], l: [1], r: [2] }), false);
  assert.strictEqual(f.xdWorth({ p: ["BASE", "week"], l: 1, r: 2 }), false);
  assert.strictEqual(f.xdWorth({ p: ["nid"], l: 1, r: 2 }), false);
  assert.strictEqual(f.xdWorth({ p: ["PEOPLE", "Nga", "phone"], l: "1", r: "2" }), true);
});

test("tên chỗ trùng trong Nhật ký dễ hiểu", () => {
  const all = { TASKS: [task(), task({ id: 30, title: "Việc khác" })] };
  assert.strictEqual(f.xdLabel(["TASKS", { id: 28 }, "title"], all), 'Việc "Bàn giao xe" › tên việc');
  assert.strictEqual(f.xdLabel(["PEOPLE", "Nga", "phone"], { PEOPLE: { Nga: {} } }), "Nhân viên › Nga › điện thoại");
});
