// Kiểm thử các quy tắc nghiệp vụ: tính đúng hạn, ai được duyệt đơn, qua ngày mới khi app vẫn mở.
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("../helpers/source");

for (const SRC of ["index.html", "app2.js"]) {
  test(`[${SRC}] đúng hạn tính theo ngày gửi duyệt, không theo ngày duyệt`, () => {
    const f = load(SRC, ["ontimeOf"], { extra: `var TODAY="2026-12-21";` });
    // gửi duyệt đúng hạn, người duyệt bấm duyệt muộn 3 ngày: vẫn đúng hạn
    assert.strictEqual(f.ontimeOf({ due: "2026-12-18", sub: "2026-12-18", doneAt: "2026-12-21" }), true);
    // gửi duyệt sau hạn: trễ
    assert.strictEqual(f.ontimeOf({ due: "2026-12-18", sub: "2026-12-19", doneAt: "2026-12-19" }), false);
    // việc cũ chưa ghi ngày gửi duyệt: dùng ngày duyệt như trước
    assert.strictEqual(f.ontimeOf({ due: "2026-12-18", doneAt: "2026-12-20" }), false);
    assert.strictEqual(f.ontimeOf({ due: "2026-12-25", doneAt: "2026-12-20" }), true);
    // chưa có cả hai: so với hôm nay
    assert.strictEqual(f.ontimeOf({ due: "2026-12-21" }), true);
    assert.strictEqual(f.ontimeOf({ due: "2026-12-20" }), false);
  });

  test(`[${SRC}] gửi duyệt ghi lại ngày gửi`, () => {
    const f = load(SRC, ["submitReview"], {
      extra: `var TODAY="2026-12-21",me="nv1",ACC={nv1:{name:"An"}};
        function hist(){} function approverKeys(){return []} function notify(){} function log(){}`,
    });
    const t = { status: "doing", note: "Sếp yêu cầu sửa", due: "2026-12-22" };
    f.submitReview(t);
    assert.strictEqual(t.status, "review");
    assert.strictEqual(t.sub, "2026-12-21");
    assert.strictEqual(t.note, "");
  });

  const rq = (me, acc) =>
    load(SRC, ["rqApprover", "isBossRole", "isBoss", "isSuper", "wrApprovers"], {
      extra: `var SUPER="iamwuyt",me=${JSON.stringify(me)},ACC=${JSON.stringify(acc)};`,
    }).rqApprover;
  const ACC = {
    iamwuyt: { name: "Sếp", role: "quanly" },
    ql2: { name: "Quản lý 2", role: "quanly" },
    tbp: { name: "Trưởng KD", role: "truongbp", dept: "Kinh doanh" },
    nv: { name: "Nhân viên", role: "nhanvien", dept: "Kinh doanh" },
    ad1: { name: "QTV 1", role: "admin" },
    ad2: { name: "QTV 2", role: "admin" },
  };

  test(`[${SRC}] quản lý không tự duyệt đơn của chính mình (trừ quản lý cao nhất)`, () => {
    assert.strictEqual(rq("ql2", ACC)({ key: "ql2", dept: "" }), false);
    assert.strictEqual(rq("iamwuyt", ACC)({ key: "ql2", dept: "" }), true);
    assert.strictEqual(rq("iamwuyt", ACC)({ key: "iamwuyt", dept: "" }), true);
    assert.strictEqual(rq("tbp", ACC)({ key: "tbp", dept: "Kinh doanh" }), false);
    assert.strictEqual(rq("ad1", ACC)({ key: "ad1", dept: "" }), false);
  });

  test(`[${SRC}] quyền duyệt đơn của người khác giữ như cũ`, () => {
    const r = { key: "nv", dept: "Kinh doanh" };
    assert.strictEqual(rq("tbp", ACC)(r), true);
    assert.strictEqual(rq("ql2", ACC)(r), true);
    assert.strictEqual(rq("nv", ACC)({ key: "tbp", dept: "Kinh doanh" }), false);
    assert.strictEqual(rq("tbp", ACC)({ key: "x", dept: "Kỹ thuật" }), false);
    // đơn của quản trị viên chỉ quản trị viên khác duyệt
    assert.strictEqual(rq("ad2", ACC)({ key: "ad1", dept: "" }), true);
    assert.strictEqual(rq("ql2", ACC)({ key: "ad1", dept: "" }), false);
  });

  test(`[${SRC}] qua ngày mới khi app vẫn mở: đổi TODAY, chạy nhắc việc và vẽ lại`, () => {
    const S = { calls: [] };
    const f = load(SRC, ["dayRoll", "todayIso", "isoOf", "pad"], {
      context: { S },
      extra: `var TODAY="2000-01-01",me="nv1",ACC={nv1:{}},AIRULES={autoNudge:true};
        function nudgeRun(){S.calls.push("nudge");return 1} function dueRun(){S.calls.push("due");return 0}
        function persist(){S.calls.push("persist")} function repaint(){S.calls.push("repaint");S.today=TODAY}
        function setInterval(){}`,
    });
    assert.strictEqual(f.dayRoll(), true);
    assert.strictEqual(S.today, f.todayIso());
    assert.deepStrictEqual(S.calls, ["nudge", "due", "persist", "repaint"]);
    // cùng ngày: không làm gì thêm
    assert.strictEqual(f.dayRoll(), false);
    assert.strictEqual(S.calls.length, 4);
  });
}
