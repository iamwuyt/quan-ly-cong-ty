// Đọc mã nguồn của app và lấy ra từng hàm để kiểm thử riêng lẻ,
// không cần sửa code app (toàn bộ code nằm trong một hàm tự chạy).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const acorn = require("acorn");

const ROOT = path.resolve(__dirname, "..", "..");

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

// Các đoạn <script> viết thẳng trong trang HTML (bỏ qua <script src=...>).
function inlineScripts(html) {
  const out = [];
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1] || "";
    if (/\ssrc\s*=/.test(attrs)) continue;
    const type = (/\stype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs) || [])[1];
    if (type && !/javascript|module/i.test(type)) continue;
    const line = html.slice(0, m.index).split("\n").length;
    out.push({ code: m[2], line, module: /module/i.test(type || "") });
  }
  return out;
}

function parse(code, opts = {}) {
  return acorn.parse(code, { ecmaVersion: "latest", sourceType: opts.module ? "module" : "script", allowHashBang: true });
}

// Mã JS chính của trang quản lý: app2.js (bản nguồn) và đoạn script lớn nhất trong index.html (bản đang chạy).
const SOURCES = {
  "app2.js": () => read("app2.js"),
  "index.html": () => inlineScripts(read("index.html")).sort((a, b) => b.code.length - a.code.length)[0].code,
};

// Tìm các khai báo cấp cao nhất trong hàm tự chạy: function x(){} và var x=...
function topLevelDecls(code) {
  const ast = parse(code);
  const decls = new Map();
  const visit = (body) => {
    for (const node of body) {
      if (node.type === "FunctionDeclaration") decls.set(node.id.name, code.slice(node.start, node.end));
      if (node.type === "VariableDeclaration") {
        for (const d of node.declarations) {
          if (d.id.type === "Identifier" && d.init) decls.set(d.id.name, "var " + code.slice(d.start, d.end) + ";");
        }
      }
    }
  };
  for (const st of ast.body) {
    // (function(){ ... })();
    const call = st.type === "ExpressionStatement" && st.expression.type === "CallExpression" ? st.expression : null;
    const fn = call && call.callee;
    if (fn && (fn.type === "FunctionExpression" || fn.type === "ArrowFunctionExpression") && fn.body.body) visit(fn.body.body);
  }
  visit(ast.body);
  return decls;
}

const cache = new Map();
// Nạp các hàm theo tên vào một môi trường riêng; extra là mã cho các biến phụ thuộc (ví dụ TODAY).
function load(sourceName, names, { extra = "", context = {} } = {}) {
  if (!cache.has(sourceName)) cache.set(sourceName, topLevelDecls(SOURCES[sourceName]()));
  const decls = cache.get(sourceName);
  const parts = names.map((n) => {
    if (!decls.has(n)) throw new Error(`Không tìm thấy "${n}" trong ${sourceName}`);
    return decls.get(n);
  });
  const ctx = vm.createContext({ ...context });
  vm.runInContext(extra + "\n" + parts.join("\n") + "\nthis.__out={" + names.join(",") + "};", ctx);
  return ctx.__out;
}

module.exports = { ROOT, read, inlineScripts, parse, SOURCES, topLevelDecls, load };
