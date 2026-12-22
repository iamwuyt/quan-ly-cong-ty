// Kiểm thử phần gộp dữ liệu khi hai người cùng sửa (đồng bộ Supabase).
// Đây là phần dễ gây mất dữ liệu nhất: m3(gốc, của mình, của server) phải giữ được thay đổi của cả hai bên.
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");

const f = load("index.html", ["jEq", "jClone", "isObj", "allObjs", "hasIds", "CNTRE", "M3C", "M3P", "m3", "mObj", "mArr", "CNTPAIR", "fixCounters", "qCanon"]);
// kết quả tạo trong môi trường vm riêng, chuyển về JSON để so sánh
const plain = (x) => JSON.parse(JSON.stringify(x));

test("chỉ một bên sửa thì lấy bản của bên đó", () => {
  const b = { a: 1 };
  assert.deepStrictEqual(plain(f.m3(b, { a: 2 }, b)), { a: 2 });
  assert.deepStrictEqual(plain(f.m3(b, b, { a: 3 })), { a: 3 });
});

test("hai người sửa hai trường khác nhau thì giữ cả hai", () => {
  const b = { name: "A", phone: "1" };
  const out = f.m3(b, { name: "B", phone: "1" }, { name: "A", phone: "2" });
  assert.deepStrictEqual(plain(out), { name: "B", phone: "2" });
});

test("hai người cùng thêm việc mới (danh sách có id) thì không mất việc nào", () => {
  const b = { TASKS: [{ id: 1, t: "cũ" }] };
  const l = { TASKS: [{ id: 1, t: "cũ" }, { id: 2, t: "của tôi" }] };
  const r = { TASKS: [{ id: 1, t: "cũ" }, { id: 2, t: "của người khác" }] };
  const out = plain(f.m3(b, l, r));
  const titles = out.TASKS.map((x) => x.t).sort();
  assert.deepStrictEqual(titles, ["cũ", "của người khác", "của tôi"]);
  const ids = out.TASKS.map((x) => x.id);
  assert.strictEqual(new Set(ids).size, ids.length, "id các việc phải khác nhau");
});

test("một người xóa, người kia không đụng tới thì mục bị xóa", () => {
  const b = { TASKS: [{ id: 1 }, { id: 2 }] };
  const l = { TASKS: [{ id: 1 }] };
  const out = plain(f.m3(b, l, b));
  assert.deepStrictEqual(out.TASKS, [{ id: 1 }]);
});

test("người này xóa một việc, người kia sửa việc khác thì giữ cả hai thay đổi", () => {
  const b = { TASKS: [{ id: 1, s: "new" }, { id: 2, s: "new" }] };
  const l = { TASKS: [{ id: 2, s: "new" }] };
  const r = { TASKS: [{ id: 1, s: "new" }, { id: 2, s: "done" }] };
  assert.deepStrictEqual(plain(f.m3(b, l, r)).TASKS, [{ id: 2, s: "done" }]);
});

test("bộ đếm id lấy số lớn hơn của hai bên", () => {
  assert.strictEqual(f.m3(5, 7, 9, "nid"), 9);
  assert.strictEqual(f.m3(5, 9, 7, "rqid"), 9);
});

test("danh sách không có id: giữ mục mới của cả hai bên, bỏ mục đã xóa", () => {
  const b = [{ x: 1 }, { x: 2 }];
  const l = [{ x: 1 }, { x: 2 }, { x: 3 }];
  const r = [{ x: 2 }, { x: 4 }];
  assert.deepStrictEqual(plain(f.mArr(b, l, r)).sort((a, c) => a.x - c.x), [{ x: 2 }, { x: 3 }, { x: 4 }]);
});

test("fixCounters luôn đặt bộ đếm lớn hơn id lớn nhất đang có", () => {
  const o = plain(f.fixCounters({ TASKS: [{ id: 3 }, { id: 8 }], nid: 4, NOTES: [], nnid: 2 }));
  assert.strictEqual(o.nid, 9);
  assert.strictEqual(o.nnid, 2);
});
