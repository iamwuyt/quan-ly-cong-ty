// Cấu hình kiểm thử giao diện (Playwright): tự bật máy chủ tĩnh rồi mở app bằng Chromium.
const { defineConfig, devices } = require("@playwright/test");

const PORT = 4173;

module.exports = defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    trace: "off",
  },
  projects: [
    { name: "may-tinh", use: { ...devices["Desktop Chrome"] } },
    { name: "dien-thoai", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `node scripts/serve.js ${PORT}`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
  },
});
