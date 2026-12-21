// Kiểm thử phần máy chủ (file migration trong supabase/migrations) trên Postgres thật chạy trong Node (PGlite).
// Không đụng dữ liệu thật. Kiểm: chuyển dữ liệu cũ, ghi từng dòng có chặn ghi đè, app bản cũ, sao lưu/khôi phục/đặt lại.
const test = require("node:test");
const assert = require("node:assert");
const { taoCSDL } = require("../helpers/csdl");
const { load } = require("../helpers/source");
const mau = require("../fixtures/du-lieu-mau");

const f = load("index.html", ["isObj", "QK_L", "QK_ML", "QK_M", "QK_BIG", "qKind", "qCanon", "qHash", "qId", "qKeyCmp", "qSplit", "qJoin", "qDiff", "qApply", "qParts"]);
const plain = (x) => JSON.parse(JSON.stringify(x));
const norm = (x) => JSON.parse(f.qCanon(x));
// bỏ các phần rỗng mà máy chủ tự thêm (danh sách/bảng chưa có gì) để so sánh
const bỏRỗng = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => !(Array.isArray(v) ? v.length === 0 : v && typeof v === "object" && Object.keys(v).length === 0)));

async function moi() {
  const m = mau();
  const db = await taoCSDL({ kv: { main: m.main, big: m.big } });
  return { db, m };
}
const rbTừ = (pull) => f.qApply({}, pull.rows);

test("chuyển dữ liệu cũ: dựng lại từ từng dòng ra đúng như khối cũ", async () => {
  const { db, m } = await moi();
  const main = (await db.query("select public.qlct_compose('main') as v")).rows[0].v;
  const big = (await db.query("select public.qlct_compose('big') as v")).rows[0].v;
  assert.deepStrictEqual(bỏRỗng(norm(main)), bỏRỗng(norm(m.main)));
  assert.deepStrictEqual(norm(big), norm(m.big));
  // thứ tự danh sách giữ nguyên
  assert.deepStrictEqual(main.TASKS.map((t) => t.id), [28, 27, 25]);
  assert.strictEqual(main.NOTIF.tuananh.length, 2);
  // sao lưu nguyên trạng trước khi chuyển
  const bk = await db.query("select key from public.kv_saoluu_truoc_tach order by key");
  assert.deepStrictEqual(bk.rows.map((r) => r.key), ["big", "main"]);
});

test("chạy migration lần hai không ghi lại gì (chạy lại an toàn)", async () => {
  const { db } = await moi();
  const r1 = (await db.query("select max(rev) as r from public.qrows")).rows[0].r;
  await db.migrate();
  const r2 = (await db.query("select max(rev) as r from public.qrows")).rows[0].r;
  assert.strictEqual(Number(r2), Number(r1));
});

test("app tách dòng khớp với máy chủ: sau khi chuyển đổi, app không thấy gì cần gửi lại", async () => {
  const { db, m } = await moi();
  const rb = rbTừ(await db.pull("son"));
  const ch = f.qDiff(f.qSplit(Object.assign({}, m.main, m.big), rb), rb);
  assert.deepStrictEqual(plain(ch), []);
});

test("hai người sửa hai việc khác nhau cùng lúc: cả hai đều được lưu, không ai bị chặn", async () => {
  const { db } = await moi();
  const p = await db.pull("son");
  const rb = rbTừ(p);
  const get = (k1) => Object.values(rb).find((r) => r.c === "TASKS" && r.k1 === k1);
  const t28 = get("#28"), t27 = get("#27");
  const a = await db.push("son", [{ c: "TASKS", k1: "#28", v: Object.assign(JSON.parse(t28.v), { status: "done" }), o: t28.o, r: t28.r }], p.rev);
  const b = await db.push("tuananh", [{ c: "TASKS", k1: "#27", v: Object.assign(JSON.parse(t27.v), { title: "Đổi tên" }), o: t27.o, r: t27.r }], p.rev);
  assert.deepStrictEqual(a.bad, []);
  assert.deepStrictEqual(b.bad, []);
  const main = (await db.kv("main")).value; // bản sao kv cũng được cập nhật
  assert.strictEqual(main.TASKS.find((t) => t.id === 28).status, "done");
  assert.strictEqual(main.TASKS.find((t) => t.id === 27).title, "Đổi tên");
  // người thứ hai nhận được cả dòng người thứ nhất vừa sửa
  assert.ok(b.rows.some((r) => r.k1 === "#28"));
});

test("hai người sửa đúng một dòng: người sau bị từ chối dòng đó (để app gộp), không ghi đè", async () => {
  const { db } = await moi();
  const p = await db.pull("son");
  const acc = Object.values(rbTừ(p)).find((r) => r.c === "ACC" && r.k1 === "hoa");
  const v = JSON.parse(acc.v);
  const a = await db.push("son", [{ c: "ACC", k1: "hoa", v: Object.assign({}, v, { dept: "A" }), o: 0, r: acc.r }], p.rev);
  const b = await db.push("tuananh", [
    { c: "ACC", k1: "hoa", v: Object.assign({}, v, { name: "B" }), o: 0, r: acc.r },
    { c: "SET", k1: "hours", v: "07:00", o: 0, r: Object.values(rbTừ(p)).find((r) => r.c === "SET" && r.k1 === "hours").r },
  ], p.rev);
  assert.deepStrictEqual(a.bad, []);
  assert.deepStrictEqual(b.bad, [{ c: "ACC", k1: "hoa", k2: "" }]);
  const main = (await db.kv("main")).value;
  assert.strictEqual(main.ACC.hoa.dept, "A", "bản của người trước còn nguyên");
  assert.strictEqual(main.SET.hours, "07:00", "dòng không trùng của người sau vẫn được lưu");
});

test("hai người cùng thêm dòng mới trùng khóa: người sau bị từ chối, không mất dòng của người trước", async () => {
  const { db } = await moi();
  const p = await db.pull("son");
  const a = await db.push("son", [{ c: "TASKS", k1: "#29", v: { id: 29, title: "Của Sơn" }, o: 1, r: 0 }], p.rev);
  const b = await db.push("tuananh", [{ c: "TASKS", k1: "#29", v: { id: 29, title: "Của Tuấn Anh" }, o: 1, r: 0 }], p.rev);
  assert.deepStrictEqual(a.bad, []);
  assert.strictEqual(b.bad.length, 1);
  assert.strictEqual((await db.kv("main")).value.TASKS.find((t) => t.id === 29).title, "Của Sơn");
});

test("xóa dòng: máy khác nhận được dấu đã xóa khi hỏi các thay đổi", async () => {
  const { db } = await moi();
  const p = await db.pull("son");
  const t25 = Object.values(rbTừ(p)).find((r) => r.c === "TASKS" && r.k1 === "#25");
  const a = await db.push("son", [{ c: "TASKS", k1: "#25", d: true, r: t25.r }], p.rev);
  assert.deepStrictEqual(a.bad, []);
  const d = await db.pull("tuananh", p.rev);
  assert.strictEqual(d.full, false);
  assert.deepStrictEqual(d.rows.map((r) => [r.k1, r.d]), [["#25", true]]);
  assert.ok(!(await db.kv("main")).value.TASKS.some((t) => t.id === 25));
});

test("người ngoài (chưa đăng nhập / bị khóa) không đọc, không ghi được", async () => {
  const { db } = await moi();
  await assert.rejects(db.pull(null));
  await assert.rejects(db.push(null, []));
  await db.query("update public.members set locked = true where username = 'son'");
  await assert.rejects(db.push("son", [{ c: "SET", k1: "x", v: 1, r: 0 }]));
});

test("app bản cũ ghi cả khối kv: máy chủ chỉ đổi đúng những dòng khác đi", async () => {
  const { db, m } = await moi();
  const before = await db.pull("son");
  const main = (await db.kv("main")).value;
  main.PEOPLE["Nga"].phone = "0999";
  main.LOG.unshift({ t: "mới", act: "từ app cũ" });
  await db.as("son", "update public.kv set value = $1, updated_at = now() where key = 'main'", [JSON.stringify(main)]);
  const d = await db.pull("tuananh", before.rev);
  const changed = d.rows.map((r) => r.c + "/" + r.k1).sort();
  assert.ok(changed.includes("PEOPLE/Nga"));
  assert.strictEqual(changed.filter((x) => x.startsWith("LOG/")).length >= 1, true);
  assert.ok(!changed.some((x) => x.startsWith("TASKS/") || x.startsWith("ACC/")), "phần không sửa không bị ghi lại: " + changed);
  const back = (await db.query("select public.qlct_compose('main') as v")).rows[0].v;
  assert.strictEqual(back.PEOPLE["Nga"].phone, "0999");
  assert.strictEqual(back.LOG[0].act, "từ app cũ");
  void m;
});

test("app bản cũ và app mới sửa cùng lúc phần khác nhau: giữ cả hai", async () => {
  const { db } = await moi();
  const p = await db.pull("son");
  const ppl = Object.values(rbTừ(p)).find((r) => r.c === "PEOPLE" && r.k1 === "Hòa");
  // app mới sửa Hòa
  await db.push("son", [{ c: "PEOPLE", k1: "Hòa", v: Object.assign(JSON.parse(ppl.v), { phone: "0888" }), o: 0, r: ppl.r }], p.rev);
  // app cũ đọc bản kv mới nhất (đã có sửa của app mới), sửa phần khác rồi ghi cả khối
  const main = (await db.kv("main")).value;
  main.SET.company = "Đổi tên công ty";
  await db.as("tuananh", "update public.kv set value = $1, updated_at = now() where key = 'main'", [JSON.stringify(main)]);
  const back = (await db.query("select public.qlct_compose('main') as v")).rows[0].v;
  assert.strictEqual(back.PEOPLE["Hòa"].phone, "0888");
  assert.strictEqual(back.SET.company, "Đổi tên công ty");
});

test("khôi phục sao lưu (ghi đè cả khối kv) và đặt lại (xóa kv) vẫn đúng", async () => {
  const { db, m } = await moi();
  const p = await db.pull("son");
  // đặt lại: xóa kv main/big như hàm reset_all
  await db.query("delete from public.kv where key in ('main','big')");
  const sau = await db.pull("son", 0);
  assert.strictEqual(sau.rows.length, 0, "không còn dòng nào");
  const d = await db.pull("tuananh", p.rev);
  assert.ok(d.rows.length > 0 && d.rows.every((r) => r.d), "máy khác nhận dấu đã xóa");
  // khôi phục: ghi lại khối kv từ file sao lưu
  await db.query("insert into public.kv (key, value, updated_at) values ('main', $1, now()), ('big', $2, now()) on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at", [JSON.stringify(m.main), JSON.stringify(m.big)]);
  const back = (await db.query("select public.qlct_compose('main') as v")).rows[0].v;
  assert.deepStrictEqual(bỏRỗng(norm(back)), bỏRỗng(norm(m.main)));
});

test("máy lâu không đồng bộ (dòng xóa đã được dọn) thì nhận lại đầy đủ", async () => {
  const { db } = await moi();
  await db.query("update public.qmeta set n = 999 where k = 'purged'");
  const d = await db.pull("son", 5);
  assert.strictEqual(d.full, true);
  assert.ok(d.rows.length > 10);
});
