// Kiểm thử phần tách khối dữ liệu chung thành từng dòng (app chỉ gửi dòng mình sửa).
// Mục tiêu: sửa một chỗ thì chỉ đúng chỗ đó được gửi đi, các phần khác giữ nguyên.
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");
const mau = require("../fixtures/du-lieu-mau");

const NAMES = ["isObj", "QK_L", "QK_ML", "QK_M", "QK_BIG", "qKind", "qCanon", "qHash", "qId", "qKeyCmp", "qSplit", "qJoin", "qDiff", "qApply", "qParts"];
const f = load("index.html", NAMES);
const plain = (x) => JSON.parse(JSON.stringify(x));
const all = () => { const m = mau(); return Object.assign({}, m.main, m.big); };
// giả làm máy chủ: nhận các thay đổi, trả lại dòng có số phiên bản
function server(ch, rb, rev0 = 0) {
  let rev = rev0;
  const rows = ch.map((x) => (x.d ? { c: x.c, k1: x.k1, k2: x.k2, d: true, r: ++rev } : { c: x.c, k1: x.k1, k2: x.k2, v: x.v, o: x.o, r: ++rev }));
  return f.qApply(rb, rows);
}
const sortKeys = (x) => JSON.parse(f.qCanon(x));

test("tách rồi ghép lại được đúng dữ liệu ban đầu", () => {
  const blob = all();
  const rb = server(f.qDiff(f.qSplit(blob, {}), {}), {});
  assert.deepStrictEqual(sortKeys(plain(f.qJoin(rb))), sortKeys(blob));
});

test("giữ đúng thứ tự trong danh sách (việc, thông báo, nhật ký)", () => {
  const blob = all();
  const back = plain(f.qJoin(server(f.qDiff(f.qSplit(blob, {}), {}), {})));
  assert.deepStrictEqual(back.TASKS.map((t) => t.id), [28, 27, 25]);
  assert.deepStrictEqual(back.NOTIF.hoa.map((n) => n.t), ["Tuấn Anh đã duyệt", "Nhắc việc"]);
  assert.strictEqual(back.NOTIF.tuananh.length, 2, "hai thông báo giống hệt nhau vẫn giữ đủ cả hai");
  assert.deepStrictEqual(back.HAND.map((h) => h.id), [2, 1]);
});

test("không sửa gì thì không gửi gì", () => {
  const blob = all();
  const rb = server(f.qDiff(f.qSplit(blob, {}), {}), {});
  assert.strictEqual(f.qDiff(f.qSplit(all(), rb), rb).length, 0);
});

test("sửa một việc thì chỉ gửi đúng dòng của việc đó", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.TASKS[1].status = "doing";
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.strictEqual(ch.length, 1);
  assert.deepStrictEqual([ch[0].c, ch[0].k1], ["TASKS", "#27"]);
  assert.ok(ch[0].r > 0, "kèm số phiên bản đã thấy để máy chủ chặn ghi đè");
});

test("thêm việc mới lên đầu danh sách: chỉ gửi việc mới, không đánh số lại các việc khác", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.TASKS.unshift({ id: 29, who: "Sơn", title: "Việc mới" });
  b.nid = 30;
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.deepStrictEqual(ch.map((x) => x.c + "/" + x.k1).sort(), ["TASKS/#29", "nid/"]);
  const back = plain(f.qJoin(server(ch, rb, 1000)));
  assert.deepStrictEqual(back.TASKS.map((t) => t.id), [29, 28, 27, 25]);
});

test("nhật ký thêm dòng mới và cắt bớt dòng cũ: chỉ một dòng thêm, một dòng xóa", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.LOG.unshift({ t: "10:00", act: "Mới" });
  b.LOG.length = 2;
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.strictEqual(ch.filter((x) => !x.d).length, 1);
  assert.strictEqual(ch.filter((x) => x.d).length, 1);
  assert.deepStrictEqual(plain(f.qJoin(server(ch, rb, 1000))).LOG.map((x) => x.act), ["Mới", "Bình luận"]);
});

test("đánh dấu đã đọc một thông báo của một người không đụng thông báo người khác", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.NOTIF.hoa[0].u = true;
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.ok(ch.every((x) => x.c === "NOTIF" && x.k1 === "hoa"), JSON.stringify(ch));
  assert.ok(ch.length <= 2);
});

test("sửa nhân viên, tài khoản, cài đặt: mỗi thứ là một dòng riêng", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.PEOPLE["Nga"].phone = "0911111111";
  b.ACC.son.dept = "Kỹ thuật";
  b.SET.hours = "07:30 đến 17:00";
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.deepStrictEqual(ch.map((x) => x.c + "/" + x.k1).sort(), ["ACC/son", "PEOPLE/Nga", "SET/hours"]);
});

test("xóa một nhân viên chỉ xóa đúng dòng đó", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  delete b.PEOPLE["Sơn"];
  const ch = plain(f.qDiff(f.qSplit(b, rb), rb));
  assert.deepStrictEqual(ch.map((x) => [x.c, x.k1, !!x.d]), [["PEOPLE", "Sơn", true]]);
});

test("xóa hết việc thì ghép lại vẫn ra danh sách rỗng (không giữ việc cũ)", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.TASKS = [];
  const rb2 = server(f.qDiff(f.qSplit(b, rb), rb), rb, 1000);
  assert.deepStrictEqual(plain(f.qJoin(rb2)).TASKS, []);
});

test("đổi chỗ các mục thì đánh số lại và ghép ra đúng thứ tự mới", () => {
  const rb = server(f.qDiff(f.qSplit(all(), {}), {}), {});
  const b = all();
  b.TASKS.reverse();
  const back = plain(f.qJoin(server(f.qDiff(f.qSplit(b, rb), rb), rb, 1000)));
  assert.deepStrictEqual(back.TASKS.map((t) => t.id), [25, 27, 28]);
});

test("phần dữ liệu lạ (app thêm sau này) vẫn lưu được nguyên khối", () => {
  const b = all();
  b.MOI = { a: [1, 2], b: "x" };
  const back = plain(f.qJoin(server(f.qDiff(f.qSplit(b, {}), {}), {})));
  assert.deepStrictEqual(back.MOI, { a: [1, 2], b: "x" });
});

test("tách phần main / big đúng chỗ", () => {
  const p = plain(f.qParts(all()));
  assert.deepStrictEqual(Object.keys(p.big).sort(), ["FIELD", "HAND", "fid", "hdid"]);
  assert.ok(p.main.TASKS && !p.main.HAND);
});

test("qCanon không phụ thuộc thứ tự khóa", () => {
  assert.strictEqual(f.qCanon({ b: 1, a: { d: 2, c: 3 } }), f.qCanon({ a: { c: 3, d: 2 }, b: 1 }));
});
