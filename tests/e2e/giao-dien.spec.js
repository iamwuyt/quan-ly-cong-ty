// Logic giao diện: tên người/bộ phận có ký tự đặc biệt không được chạy thành mã trong trang,
// và mất quyền trong lúc đang mở trang thì bị đưa về Trang chủ. Dùng máy chủ kv giả, không đụng dữ liệu thật.
const { test, expect } = require("@playwright/test");
const { isolate } = require("./mock");
const { kvServer } = require("./kv-gia");
const { pgServer } = require("./may-chu-pg");
const { load } = require("../helpers/source");
const f = load("index.html", ["isObj", "qCanon", "qId", "qApply"]);

const T1 = "2026-12-01T00:00:01.000Z";
const clone = (x) => JSON.parse(JSON.stringify(x));
const auth = (u) => JSON.stringify({ at: "t-" + u, rt: "r-" + u, exp: Date.now() + 3600e3, u });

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

async function openAs(context, srv, user, main, big) {
  const page = await context.newPage();
  const errors = await isolate(page, { supabase: srv.handle });
  await page.addInitScript((items) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
  }, {
    "qlct-auth": auth(user),
    "qlct-v3": JSON.stringify(main),
    "qlct-v3-big": JSON.stringify(big),
    "qlct-base-m": JSON.stringify(main),
    "qlct-base-b": JSON.stringify(big),
    "qlct-sync-ts": T1,
    "qlct-sync-ts-big": T1,
  });
  await page.goto("/");
  await expect(page.locator("#dash-view")).toBeVisible({ timeout: 15000 });
  return { page, errors };
}

const BAD = '<img src=x onerror="window.__xss=1">';

test("tên người và bộ phận có ký tự HTML hiện đúng chữ, không chạy thành mã", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const m = clone(base.main);
  const dept = m.DEPTS[0];
  m.PEOPLE[BAD] = { dept, active: true };
  m.TASKS = [{ id: 900, who: BAD, title: "Việc thử", status: "doing", due: "2030-01-01", note: "", hist: [], cmts: [] }].concat(m.TASKS || []);
  m.nid = Math.max(m.nid || 1, 901);
  const srv = kvServer({ main: { value: m, updated_at: T1 }, big: { value: base.big, updated_at: T1 } });
  const { page: p, errors } = await openAs(context, srv, "iamwuyt", m, base.big);

  await p.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-go", "giaoviec"); document.getElementById("p-group").appendChild(b); b.click(); });
  await expect(p.locator("#gv-body")).toContainText("Việc thử");
  await expect(p.locator("#gv-body")).toContainText(BAD);
  await p.locator('[data-open="900"]').first().click();
  await expect(p.locator("#drawer")).toBeVisible();
  await expect(p.locator("#dr-body")).toContainText(BAD);
  expect(await p.evaluate(() => window.__xss)).toBeUndefined();
  expect(await p.locator("#gv-body img, #dr-body img").count()).toBe(0);
  expect(errors).toEqual([]);
});

test("đang mở trang Giao việc mà bị tắt quyền thì được đưa về Trang chủ", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const m = clone(base.main);
  const dept = m.DEPTS[0];
  m.PEOPLE["Sơn Thử"] = { dept, active: true, key: "son" };
  m.ACC.son = { name: "Sơn Thử", role: "r_son", dept, who: "Sơn Thử" };
  m.PERM.r_son = { giaoviec: 1 };
  m.NOTIF = Object.assign({}, m.NOTIF, { son: [] });
  const srv = await pgServer({ kv: { main: m, big: base.big } });
  const pl = await srv.db.pull("son");
  const p = await context.newPage();
  const errors = await isolate(p, { supabase: srv.handle });
  await p.addInitScript((items) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
  }, {
    "qlct-auth": auth("son"),
    "qlct-rows": JSON.stringify({ rev: pl.rev, rows: f.qApply({}, pl.rows) }),
    "qlct-v3": JSON.stringify(m),
    "qlct-v3-big": JSON.stringify(base.big),
  });
  await p.goto("/");
  await expect(p.locator("#dash-view")).toBeVisible({ timeout: 15000 });

  await p.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-go", "giaoviec"); document.getElementById("p-group").appendChild(b); b.click(); });
  await expect(p.locator("#p-giaoviec")).toBeVisible();

  // quản lý tắt quyền giao việc của vai trò này (ghi thẳng lên máy chủ như máy của quản lý)
  const now = await srv.db.pull("iamwuyt");
  const row = now.rows.find((r) => r.c === "PERM" && r.k1 === "r_son");
  const res = await srv.db.push("iamwuyt", [{ c: "PERM", k1: "r_son", k2: "", v: { giaoviec: 0 }, o: 0, r: row.r }], now.rev);
  expect(res.bad).toEqual([]);
  await expect(p.locator("#p-giaoviec")).toBeHidden({ timeout: 20000 });
  await expect(p.locator("#p-trangchu")).toBeVisible();
  expect(errors).toEqual([]);
});
