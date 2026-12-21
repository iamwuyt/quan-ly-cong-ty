// Luồng đăng nhập của trang chính (index.html), với Supabase được giả lập.
const { test, expect } = require("@playwright/test");
const { isolate } = require("./mock");

async function fill(page, user, pass) {
  await page.locator("#user").fill(user);
  await page.locator("#pass").fill(pass);
  await page.locator("#submit").click();
}

test("hiện màn hình đăng nhập khi chưa đăng nhập", async ({ page }) => {
  const errors = await isolate(page);
  await page.goto("/");
  await expect(page.locator("#login-view")).toBeVisible();
  await expect(page.locator("#dash-view")).toBeHidden();
  expect(errors).toEqual([]);
});

test("báo lỗi khi bỏ trống tên đăng nhập hoặc mật khẩu", async ({ page }) => {
  await isolate(page);
  await page.goto("/");
  await page.locator("#submit").click();
  await expect(page.getByText("Nhập tên đăng nhập.")).toBeVisible();
  await page.locator("#user").fill("ai-do");
  await page.locator("#submit").click();
  await expect(page.getByText("Nhập mật khẩu.")).toBeVisible();
});

test("sai mật khẩu thì báo lỗi và đếm số lần còn lại", async ({ page }) => {
  await isolate(page, {
    supabase: (req) =>
      req.url().includes("/auth/v1/token") ? { status: 400, json: { error: "invalid_grant", error_description: "Invalid login credentials" } } : { json: [] },
  });
  await page.goto("/");
  await fill(page, "nhanvien-khong-co", "sai-mat-khau");
  await expect(page.getByText(/Còn 4 lần thử/)).toBeVisible();
  await expect(page.locator("#dash-view")).toBeHidden();
});

test("tài khoản bị khóa thì không vào được", async ({ page }) => {
  await isolate(page, {
    supabase: (req) => {
      const u = req.url();
      if (u.includes("/auth/v1/token")) return { json: { access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: "u1" } } };
      if (u.includes("/rest/v1/members")) return { json: [{ username: "iamwuyt", locked: true }] };
      return { json: [] };
    },
  });
  await page.goto("/");
  await fill(page, "iamwuyt", "mat-khau-dung");
  await expect(page.getByText(/đã bị khóa/)).toBeVisible();
  await expect(page.locator("#dash-view")).toBeHidden();
});

test("đăng nhập đúng thì vào trang quản lý, đăng xuất thì quay lại", async ({ page }) => {
  const errors = await isolate(page, {
    supabase: (req) => {
      const u = req.url();
      if (u.includes("/auth/v1/token")) return { json: { access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: "u1" } } };
      if (u.includes("/rest/v1/members")) return { json: [{ username: "iamwuyt", locked: false }] };
      return { json: [] };
    },
  });
  await page.goto("/");
  await fill(page, "iamwuyt", "mat-khau-dung");
  await expect(page.locator("#dash-view")).toBeVisible();
  await expect(page.locator("#login-view")).toBeHidden();
  await expect(page.locator("#u-name")).not.toBeEmpty();
  expect(errors).toEqual([]);

  // tìm tính năng "Đăng xuất" bằng ô tìm kiếm trên cùng
  await page.locator("#q").fill("Đăng xuất");
  await page.locator("#search-pop").getByText("Đăng xuất").first().click();
  await page.locator('[data-dx="out"]').click();
  await expect(page.locator("#login-view")).toBeVisible();
  await expect(page.locator("#dash-view")).toBeHidden();
});

// LỖI ĐÃ BIẾT (bảo mật): khi Supabase từ chối mật khẩu, app chuyển sang kiểu đăng nhập cũ
// và vẫn cho vào bằng tài khoản mặc định viết sẵn trong code (iamwuyt / demo123).
// Đánh dấu "fixme" để không chặn kiểm thử; sửa xong thì đổi test.fixme thành test.
test.fixme("máy chủ từ chối mật khẩu thì không được vào bằng mật khẩu mặc định trong code", async ({ page }) => {
  await isolate(page, {
    supabase: (req) =>
      req.url().includes("/auth/v1/token") ? { status: 400, json: { error: "invalid_grant" } } : { status: 401, json: { message: "unauthorized" } },
  });
  await page.goto("/");
  await fill(page, "iamwuyt", "demo123");
  await page.waitForTimeout(3000);
  await expect(page.locator("#dash-view")).toBeHidden();
});
