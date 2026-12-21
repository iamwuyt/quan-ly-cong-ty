// Kiểm tra cú pháp JavaScript của mọi file .js và mọi đoạn <script> trong các trang .html.
// Một lỗi gõ nhầm dấu ngoặc là đủ làm trắng cả trang, nên đây là lớp bảo vệ đầu tiên.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const { ROOT, read, inlineScripts, parse } = require("../helpers/source");

const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"));
const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".js"));

for (const f of jsFiles) {
  test(`${f}: cú pháp JavaScript hợp lệ`, () => {
    assert.doesNotThrow(() => parse(read(f)));
  });
}

for (const f of htmlFiles) {
  test(`${f}: mọi đoạn <script> có cú pháp hợp lệ`, () => {
    const scripts = inlineScripts(read(f));
    for (const s of scripts) {
      try {
        parse(s.code, { module: s.module });
      } catch (e) {
        assert.fail(`${f}: lỗi cú pháp trong <script> bắt đầu ở dòng ${s.line}: ${e.message}`);
      }
    }
  });
}
