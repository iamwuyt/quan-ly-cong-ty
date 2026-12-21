// Mở từng trang và bảo đảm không có lỗi JavaScript làm hỏng trang.
const { test, expect } = require("@playwright/test");
const { isolate } = require("./mock");

const PAGES = [
  ["index.html", "Hệ thống quản lý công ty"],
  ["dang-nhap.html", "Đăng nhập hệ thống"],
  ["dashboard-hieu-suat.html", "Tổng quan hiệu suất"],
  ["hop-dong.html", "Hợp đồng"],
  ["bao-hanh.html", "Bảo hành"],
  ["ban-giao.html", "Bàn giao"],
  ["bao-gia-vishiko.html", "Báo giá Vishiko"],
];

for (const [file, title] of PAGES) {
  test(`${file} mở được, không có lỗi JavaScript`, async ({ page }) => {
    const errors = await isolate(page);
    await page.goto("/" + file);
    await expect(page).toHaveTitle(new RegExp(title));
    await page.waitForTimeout(500);
    expect(errors, "lỗi JavaScript trên trang").toEqual([]);
  });
}

test("manifest và service worker tải được (cài app trên điện thoại)", async ({ request }) => {
  const m = await request.get("/manifest.webmanifest");
  expect(m.ok()).toBeTruthy();
  expect((await m.json()).short_name).toBeTruthy();
  expect((await request.get("/sw.js")).ok()).toBeTruthy();
});
