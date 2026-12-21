// Lưu từng dòng: nhiều người cùng sửa các phần khác nhau thì không ai làm mất phần của ai,
// sửa trùng một chỗ thì tự gộp, máy còn chạy app bản cũ vẫn lưu được.
// Máy chủ giả chạy Postgres thật (PGlite) với đúng file migration, không đụng dữ liệu thật.
const { test, expect } = require("@playwright/test");
const { isolate } = require("./mock");
const { kvServer } = require("./kv-gia");
const { pgServer } = require("./may-chu-pg");
const { load } = require("../helpers/source");

const f = load("index.html", ["isObj", "QK_L", "QK_ML", "QK_M", "QK_BIG", "qKind", "qCanon", "qHash", "qId", "qKeyCmp", "qSplit", "qJoin", "qDiff", "qApply", "qParts"]);
const clone = (x) => JSON.parse(JSON.stringify(x));
const AUTH = JSON.stringify({ at: "t-iamwuyt", rt: "r-iamwuyt", exp: Date.now() + 3600e3, u: "iamwuyt" });

// Bản dữ liệu đầy đủ của app (đăng nhập vào máy chủ trống, app tự lưu bản đầu tiên).
async function baseSnapshot(page) {
  const srv = kvServer();
  await isolate(page, { supabase: srv.handle });
  await page.goto("/");
  await page.locator("#user").fill("iamwuyt");
  await page.locator("#pass").fill("mat-khau-dung");
  await page.locator("#submit").click();
  await expect(page.locator("#dash-view")).toBeVisible();
  await expect.poll(() => srv.rows.has("main") && srv.rows.has("big"), { timeout: 10000 }).toBe(true);
  const out = { main: clone(srv.rows.get("main").value), big: clone(srv.rows.get("big").value) };
  await page.close();
  return out;
}

async function openWith(context, handle, storage) {
  const page = await context.newPage();
  const errors = await isolate(page, { supabase: handle });
  await page.addInitScript((items) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
  }, storage);
  await page.goto("/");
  return { page, errors };
}
const localMain = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("qlct-v3") || "null"));

// trạng thái một máy mới-đồng-bộ xong rồi sửa (chưa gửi): các dòng như trên máy chủ + bản của mình
async function máyĐãĐồngBộ(srv, base, mine) {
  const p = await srv.db.pull("iamwuyt");
  return {
    "qlct-auth": AUTH,
    "qlct-rows": JSON.stringify({ rev: p.rev, rows: f.qApply({}, p.rows) }),
    "qlct-v3": JSON.stringify(mine),
    "qlct-v3-big": JSON.stringify(base.big),
    "qlct-pending": "1",
  };
}

test("hai người sửa hai phần khác nhau cùng lúc: giữ cả hai, mỗi máy thấy phần của người kia, chỉ gửi đúng dòng đã sửa", async ({ page, context, browser }) => {
  const base = await baseSnapshot(page);
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const a = clone(base.main);
  a.SET = Object.assign({}, a.SET, { hours: "07:30 đến 17:00" });
  const b = clone(base.main);
  b.PRIO = Object.assign({}, b.PRIO, { thuB: 5 });
  const sa = await máyĐãĐồngBộ(srv, base, a);
  const sb = await máyĐãĐồngBộ(srv, base, b);
  const ctxB = await browser.newContext();
  const [A, B] = await Promise.all([openWith(context, srv.handle, sa), openWith(ctxB, srv.handle, sb)]);

  await expect.poll(async () => { const m = await srv.compose("main"); return [m.SET.hours, m.PRIO.thuB]; }, { timeout: 20000 }).toEqual(["07:30 đến 17:00", 5]);
  // mỗi máy tự nhận phần người kia vừa sửa (vòng tự cập nhật 5 giây)
  await expect.poll(async () => (await localMain(A.page)).PRIO.thuB, { timeout: 20000 }).toBe(5);
  await expect.poll(async () => (await localMain(B.page)).SET.hours, { timeout: 20000 }).toBe("07:30 đến 17:00");
  // không gửi lại cả khối: mỗi lần gửi chỉ vài dòng
  const pushes = srv.calls.filter((c) => c.fn === "qlct_push");
  expect(pushes.length).toBeGreaterThan(0);
  for (const c of pushes) expect(c.n, JSON.stringify(c.ch.map((x) => x.c + "/" + x.k1))).toBeLessThan(10);
  // không ghi thẳng vào khối kv
  expect(srv.calls.filter((c) => c.fn.startsWith("kv-"))).toEqual([]);
  expect(A.errors).toEqual([]);
  expect(B.errors).toEqual([]);
  await ctxB.close();
});

test("hai người sửa cùng một tài khoản (hai trường khác nhau): tự gộp, không mất trường nào", async ({ page, context, browser }) => {
  const base = await baseSnapshot(page);
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const a = clone(base.main);
  a.ACC.iamwuyt = Object.assign({}, a.ACC.iamwuyt, { ghiChuA: "của máy A" });
  const b = clone(base.main);
  b.ACC.iamwuyt = Object.assign({}, b.ACC.iamwuyt, { ghiChuB: "của máy B" });
  const sa = await máyĐãĐồngBộ(srv, base, a);
  const sb = await máyĐãĐồngBộ(srv, base, b);
  const ctxB = await browser.newContext();
  const [A, B] = await Promise.all([openWith(context, srv.handle, sa), openWith(ctxB, srv.handle, sb)]);
  await expect.poll(async () => { const m = await srv.compose("main"); return [m.ACC.iamwuyt.ghiChuA, m.ACC.iamwuyt.ghiChuB]; }, { timeout: 20000 }).toEqual(["của máy A", "của máy B"]);
  expect(A.errors).toEqual([]);
  expect(B.errors).toEqual([]);
  await ctxB.close();
});

test("máy còn chạy app bản cũ (lưu cả khối) và máy mới cùng sửa: giữ cả hai", async ({ page, context, browser }) => {
  const base = await baseSnapshot(page);
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const kvRow = (await srv.db.query("select to_json(updated_at)#>>'{}' as t from public.kv where key = 'main'")).rows[0].t;
  const kvBig = (await srv.db.query("select to_json(updated_at)#>>'{}' as t from public.kv where key = 'big'")).rows[0].t;
  const cu = clone(base.main);
  cu.SET = Object.assign({}, cu.SET, { tuMayCu: "máy cũ" });
  const moi = clone(base.main);
  moi.PRIO = Object.assign({}, moi.PRIO, { tuMayMoi: 1 });
  const ctxB = await browser.newContext();
  const sMoi = await máyĐãĐồngBộ(srv, base, moi);
  const [OLD, NEW] = await Promise.all([
    openWith(context, (req) => srv.handle(req, { cu: true }), {
      "qlct-auth": AUTH,
      "qlct-v3": JSON.stringify(cu),
      "qlct-v3-big": JSON.stringify(base.big),
      "qlct-base-m": JSON.stringify(base.main),
      "qlct-base-b": JSON.stringify(base.big),
      "qlct-sync-ts": kvRow,
      "qlct-sync-ts-big": kvBig,
      "qlct-pending": "1",
    }),
    openWith(ctxB, srv.handle, sMoi),
  ]);
  await expect.poll(async () => { const m = await srv.compose("main"); return [m.SET.tuMayCu, m.PRIO.tuMayMoi]; }, { timeout: 25000 }).toEqual(["máy cũ", 1]);
  // máy cũ đọc khối kv (máy chủ tự dựng lại) cũng thấy phần của máy mới
  await expect.poll(async () => (await srv.db.kv("main")).value.PRIO.tuMayMoi, { timeout: 10000 }).toBe(1);
  expect(OLD.errors).toEqual([]);
  expect(NEW.errors).toEqual([]);
  await ctxB.close();
});

test("đăng nhập trên máy mới: tải đủ dữ liệu từ từng dòng và không gửi lại cả khối", async ({ page, browser }) => {
  const base = await baseSnapshot(page);
  base.main.SET = Object.assign({}, base.main.SET, { company: "Công ty từ máy chủ" });
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  const errors = await isolate(p2, { supabase: srv.handle });
  await p2.goto("/");
  await p2.locator("#user").fill("iamwuyt");
  await p2.locator("#pass").fill("mat-khau-dung");
  await p2.locator("#submit").click();
  await expect(p2.locator("#dash-view")).toBeVisible();
  await expect.poll(async () => (await localMain(p2))?.SET?.company, { timeout: 10000 }).toBe("Công ty từ máy chủ");
  expect(await p2.evaluate(() => !!localStorage.getItem("qlct-rows"))).toBe(true);
  await p2.waitForTimeout(2500);
  for (const c of srv.calls.filter((x) => x.fn === "qlct_push")) expect(c.n).toBeLessThan(10);
  expect(srv.calls.filter((c) => c.fn.startsWith("kv-"))).toEqual([]);
  expect(errors).toEqual([]);
  await ctx2.close();
});

// Lỗi 21/12/2026: giao 1 việc thì app tạo lặp vô hạn (máy chủ trả dòng về với thứ tự trường khác,
// app tưởng là việc khác nên đổi số rồi gửi thêm một bản, mãi không dừng).
test("giao 1 việc: máy chủ chỉ có đúng 1 việc, app không gửi lặp", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const mine = clone(base.main);
  const nid = Math.max(0, ...(mine.TASKS || []).map((t) => t.id || 0)) + 1;
  mine.TASKS = [{ id: nid, who: "Tuấn Anh", title: "Test", status: "new", due: "2026-12-21", note: "", hist: [{ who: "Quýt", text: "Giao việc cho Tuấn Anh", when: "08:00" }], cmts: [] }].concat(mine.TASKS || []);
  mine.nid = nid + 1;
  const { page: p, errors } = await openWith(context, srv.handle, await máyĐãĐồngBộ(srv, base, mine));
  await expect.poll(async () => p.evaluate(() => localStorage.getItem("qlct-pending")), { timeout: 10000 }).toBe(null);
  const pushes = srv.calls.filter((c) => c.fn === "qlct_push").length;
  await p.waitForTimeout(4000);
  expect(srv.calls.filter((c) => c.fn === "qlct_push").length).toBe(pushes);
  const tasks = f.qJoin(f.qApply({}, (await srv.db.pull("iamwuyt")).rows)).TASKS;
  expect(tasks.filter((t) => t.title === "Test").length).toBe(1);
  expect((await localMain(p)).TASKS.filter((t) => t.title === "Test").length).toBe(1);
  expect(errors).toEqual([]);
});

test("hai người sửa đúng một ô (tên cùng một việc): không đè im lặng, hỏi người lưu sau và ghép được cả hai", async ({ page, context, browser }) => {
  const base = await baseSnapshot(page);
  const who = Object.keys(base.main.PEOPLE)[0];
  base.main.TASKS.unshift({ id: 900, who, title: "Gốc", status: "new", due: "2026-12-30", note: "", cmts: [] });
  base.main.nid = Math.max(base.main.nid || 0, 901);
  const srv = await pgServer({ kv: { main: base.main, big: base.big } });
  const withTitle = (t) => { const m = clone(base.main); m.TASKS.find((x) => x.id === 900).title = t; return m; };
  // cả hai máy cùng đồng bộ lúc đầu, rồi mỗi người sửa tên việc theo ý mình (chưa thấy bản của nhau)
  const stA = await máyĐãĐồngBộ(srv, base, withTitle("Bản của A"));
  const stB = await máyĐãĐồngBộ(srv, base, withTitle("Bản của B"));
  // máy A lưu trước
  const A = await openWith(context, srv.handle, stA);
  await expect.poll(async () => (await srv.compose("main")).TASKS.find((x) => x.id === 900).title, { timeout: 15000 }).toBe("Bản của A");
  // máy B lưu sau
  const ctxB = await browser.newContext();
  const B = await openWith(ctxB, srv.handle, stB);
  const modal = B.page.locator("#q-modal");
  await expect(modal).toBeVisible({ timeout: 20000 });
  await expect(modal).toContainText("Bản của A");
  await expect(modal).toContainText("Bản của B");
  // bản của người kia đã nằm trong Nhật ký trước khi chọn
  await expect.poll(async () => (await srv.compose("main")).LOG.some((l) => l.kind === "conflict" && l.act.includes("Bản của A")), { timeout: 15000 }).toBe(true);
  await modal.getByRole("button", { name: "Ghép cả hai" }).click();
  await expect.poll(async () => (await srv.compose("main")).TASKS.find((x) => x.id === 900).title, { timeout: 15000 }).toBe("Bản của B / Bản của A");
  // máy A cũng nhận được bản đã ghép
  await expect.poll(async () => (await localMain(A.page)).TASKS.find((x) => x.id === 900).title, { timeout: 20000 }).toBe("Bản của B / Bản của A");
  expect(A.errors).toEqual([]);
  expect(B.errors).toEqual([]);
  await ctxB.close();
});
