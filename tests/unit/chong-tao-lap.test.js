// Chống tái diễn lỗi 21/12/2026: giao 1 việc mà app tạo lặp vô hạn.
// Nguyên nhân: máy chủ trả dòng về với các trường xếp theo thứ tự khác (qCanon sắp khóa),
// m3/mArr so bằng JSON.stringify (phụ thuộc thứ tự khóa) nên coi việc vừa gửi là "hai người cùng tạo trùng số",
// đổi số việc của mình rồi gửi thêm một bản, lặp mãi.
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");

const f = load("index.html", ["jEq", "jClone", "isObj", "allObjs", "hasIds", "CNTRE", "M3C", "M3P", "m3", "mObj", "mArr", "CNTPAIR", "fixCounters",
  "QK_L", "QK_ML", "QK_M", "QK_BIG", "qKind", "qCanon", "qHash", "qId", "qKeyCmp", "qSplit", "qJoin", "qDiff", "qApply"]);
const plain = (x) => JSON.parse(JSON.stringify(x));

test("cùng một việc, chỉ khác thứ tự trường: không bị nhân đôi", () => {
  const viec = { id: 76, title: "Test", who: "Tuấn Anh", dept: "Kinh doanh", pri: "Khẩn", s: "new" };
  const tuMayChu = JSON.parse(f.qCanon(viec)); // khóa đã bị sắp lại
  const out = plain(f.m3({ TASKS: [], nid: 76 }, { TASKS: [viec], nid: 77 }, { TASKS: [tuMayChu], nid: 76 }, ""));
  assert.strictEqual(out.TASKS.length, 1);
  assert.strictEqual(out.TASKS[0].id, 76);
});

test("mảng không có id: khác thứ tự trường vẫn là cùng mục", () => {
  const x = { b: 1, a: 2 };
  const out = plain(f.mArr([], [x], [{ a: 2, b: 1 }]));
  assert.strictEqual(out.length, 1);
});

test("hai người thật sự cùng tạo trùng số thì vẫn giữ cả hai", () => {
  const out = plain(f.mArr([], [{ id: 5, title: "A" }], [{ id: 5, title: "B" }]));
  assert.strictEqual(out.length, 2);
});

// mô phỏng đúng vòng gửi của rowsPush: gửi, máy chủ trả dòng, gộp, nếu còn khác thì gửi tiếp
test("giao 1 việc: sau vài vòng gửi chỉ có đúng 1 việc trên máy chủ", () => {
  let RB = {}, rev = 0;
  let local = { TASKS: [{ id: 1, title: "Cũ", s: "done" }], nid: 2 };
  // đồng bộ ban đầu
  let ch = f.qDiff(f.qSplit(local, RB), RB);
  RB = f.qApply(RB, ch.map((x) => Object.assign({}, x, { r: ++rev })));
  local = f.qJoin(RB); local = { TASKS: plain(local.TASKS), nid: 2 };
  // giao việc mới, các trường theo thứ tự app tạo ra
  local.TASKS.push({ id: 2, title: "Test", who: "Tuấn Anh", dept: "Kinh doanh", pri: "Khẩn", s: "new" });
  local.nid = 3;
  for (let vong = 0; vong < 10; vong++) {
    const base = f.qJoin(RB);
    ch = f.qDiff(f.qSplit(local, RB), RB);
    if (!ch.length) break;
    RB = f.qApply(RB, ch.map((x) => (x.d ? Object.assign({}, x, { r: ++rev }) : Object.assign({}, x, { r: ++rev }))));
    const merged = plain(f.fixCounters(f.m3(base, local, f.qJoin(RB), "")));
    local = { TASKS: merged.TASKS, nid: merged.nid };
  }
  assert.strictEqual(f.qDiff(f.qSplit(local, RB), RB).length, 0, "vẫn còn thay đổi chưa gửi: vòng lặp chưa dừng");
  const tasks = f.qJoin(RB).TASKS;
  assert.strictEqual(tasks.filter((t) => t.title === "Test").length, 1);
});
