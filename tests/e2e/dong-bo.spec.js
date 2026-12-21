// Nhiều người cùng sửa khối dữ liệu chung: thay đổi của mỗi người không được mất.
// Dùng máy chủ kv giả (kv-gia.js), không đụng dữ liệu thật.
const { test, expect } = require("@playwright/test");
const { isolate } = require("./mock");
const { kvServer } = require("./kv-gia");

const T1 = "2026-12-01T00:00:01.000Z";
const T2 = "2026-12-01T00:00:02.000Z";
const AUTH = JSON.stringify({ at: "t", rt: "r", exp: Date.now() + 3600e3, u: "iamwuyt" });
const clone = (x) => JSON.parse(JSON.stringify(x));

// Lấy một bản dữ liệu đầy đủ của app: đăng nhập vào máy chủ trống, app tự lưu bản đầu tiên lên.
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

// Mở app trên một máy có sẵn dữ liệu trong bộ nhớ trình duyệt.
async function openWith(context, srv, storage) {
  const page = await context.newPage();
  const errors = await isolate(page, { supabase: srv.handle });
  await page.addInitScript((items) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
  }, storage);
  await page.goto("/");
  return { page, errors };
}

test("thay đổi chưa gửi được (mất mạng, đóng app) không bị mất khi mở lại, và gộp với thay đổi của người khác", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const mine = clone(base.main);
  mine.SET = Object.assign({}, mine.SET, { thuMay: "của mình" });
  const theirs = clone(base.main);
  theirs.SET = Object.assign({}, theirs.SET, { thuNguoiKhac: "của người khác" });

  const srv = kvServer({ main: { value: theirs, updated_at: T2 }, big: { value: base.big, updated_at: T1 } });
  const { errors } = await openWith(context, srv, {
    "qlct-auth": AUTH,
    "qlct-v3": JSON.stringify(mine),
    "qlct-v3-big": JSON.stringify(base.big),
    "qlct-base-m": JSON.stringify(base.main),
    "qlct-base-b": JSON.stringify(base.big),
    "qlct-sync-ts": T1,
    "qlct-sync-ts-big": T1,
    "qlct-pending": "1",
  });

  await expect.poll(() => srv.rows.get("main").value.SET.thuMay, { timeout: 15000 }).toBe("của mình");
  expect(srv.rows.get("main").value.SET.thuNguoiKhac).toBe("của người khác");
  expect(errors).toEqual([]);
});

test("lưu thay đổi khác không ghi đè biên bản bàn giao người khác vừa thêm", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const mine = clone(base.main);
  mine.SET = Object.assign({}, mine.SET, { thuMay: "của mình" });
  const theirBig = clone(base.big);
  theirBig.HAND = [{ id: 1, customer: "Khách của người khác", device: "Xe A", by: "B" }];
  theirBig.hdid = 2;

  const srv = kvServer({ main: { value: base.main, updated_at: T1 }, big: { value: theirBig, updated_at: T2 } });
  const { page: p2 } = await openWith(context, srv, {
    "qlct-auth": AUTH,
    "qlct-v3": JSON.stringify(mine),
    "qlct-v3-big": JSON.stringify(base.big),
    "qlct-base-m": JSON.stringify(base.main),
    "qlct-base-b": JSON.stringify(base.big),
    "qlct-sync-ts": T1,
    "qlct-sync-ts-big": T1,
    "qlct-pending": "1",
  });

  await expect.poll(() => srv.rows.get("main").value.SET.thuMay, { timeout: 15000 }).toBe("của mình");
  await p2.waitForTimeout(1500); // chờ thêm để chắc app không ghi khối big
  expect(srv.rows.get("big").value.HAND.map((h) => h.customer)).toEqual(["Khách của người khác"]);
});

test("hai người cùng thêm biên bản bàn giao thì giữ cả hai", async ({ page, context }) => {
  const base = await baseSnapshot(page);
  const myBig = clone(base.big);
  myBig.HAND = [{ id: 1, customer: "Khách của mình", device: "Xe B", by: "A" }];
  myBig.hdid = 2;
  const theirBig = clone(base.big);
  theirBig.HAND = [{ id: 1, customer: "Khách của người khác", device: "Xe A", by: "B" }];
  theirBig.hdid = 2;

  const srv = kvServer({ main: { value: base.main, updated_at: T1 }, big: { value: theirBig, updated_at: T2 } });
  await openWith(context, srv, {
    "qlct-auth": AUTH,
    "qlct-v3": JSON.stringify(base.main),
    "qlct-v3-big": JSON.stringify(myBig),
    "qlct-base-m": JSON.stringify(base.main),
    "qlct-base-b": JSON.stringify(base.big),
    "qlct-sync-ts": T1,
    "qlct-sync-ts-big": T1,
    "qlct-pending": "1",
  });

  await expect
    .poll(() => srv.rows.get("big").value.HAND.map((h) => h.customer).sort(), { timeout: 15000 })
    .toEqual(["Khách của mình", "Khách của người khác"]);
  const ids = srv.rows.get("big").value.HAND.map((h) => h.id);
  expect(new Set(ids).size).toBe(2); // trùng số thì đổi số, không đè nhau
});
