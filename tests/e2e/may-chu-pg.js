// Máy chủ Supabase giả chạy bằng Postgres thật (PGlite) với đúng file migration tách từng dòng.
// App trên trình duyệt gọi vào đây như gọi Supabase: đăng nhập, hàm qlct_pull/qlct_push, bảng kv (app bản cũ).
const { taoCSDL } = require("../helpers/csdl");

// token "t-<tên đăng nhập>" cho biết ai đang gọi
const userOf = (req) => ((req.headers()["authorization"] || "").match(/Bearer t-(\w+)/) || [])[1] || null;
const ts = "to_json(updated_at)#>>'{}'";

async function pgServer({ kv } = {}) {
  const db = await taoCSDL({ kv });
  const calls = []; // các lần gọi hàm ghi: { user, fn, n }

  // opts.cu = true: giả làm máy chạy app bản cũ (chưa biết lưu từng dòng)
  async function handle(req, opts = {}) {
    const url = new URL(req.url());
    const p = url.pathname;
    const user = userOf(req);
    if (p.includes("/auth/v1/token")) {
      const body = req.postDataJSON() || {};
      const u = String(body.email || "").split("@")[0] || "iamwuyt";
      return { json: { access_token: "t-" + u, refresh_token: "r-" + u, expires_in: 3600, user: { id: u } } };
    }
    if (p.includes("/auth/v1/")) return { json: {} };
    if (p.includes("/rest/v1/members")) return { json: user ? [{ username: user, locked: false }] : [] };
    try {
      if (p.includes("/rest/v1/rpc/")) {
        // máy chạy bản app cũ / máy chủ chưa chạy migration: không có hàm
        if (opts.cu) return { status: 404, json: { code: "PGRST202", message: "Could not find the function" } };
        const fn = p.split("/rpc/")[1];
        const b = req.postDataJSON() || {};
        if (fn === "qlct_pull") return { json: (await db.as(user, "select public.qlct_pull($1) as r", [b.since || 0])).rows[0].r };
        if (fn === "qlct_push") {
          calls.push({ user, fn, n: (b.ch || []).length, ch: b.ch });
          return { json: (await db.as(user, "select public.qlct_push($1::jsonb, $2) as r", [JSON.stringify(b.ch || []), b.since || 0])).rows[0].r };
        }
        return { status: 404, json: {} };
      }
      if (p.endsWith("/rest/v1/kv")) {
        const keyQ = url.searchParams.get("key") || "";
        const method = req.method();
        if (method === "GET") {
          const keys = keyQ.startsWith("in.(") ? keyQ.slice(4, -1).split(",") : [keyQ.slice(3)];
          const r = await db.as(user, `select key, value, ${ts} as updated_at from public.kv where key = any($1)`, [keys]);
          return { json: r.rows };
        }
        if (method === "PATCH") {
          const tsQ = (url.searchParams.get("updated_at") || "").slice(3) || null;
          const body = req.postDataJSON();
          calls.push({ user, fn: "kv-patch", key: keyQ.slice(3) });
          const r = await db.as(user, `update public.kv set value = $1, updated_at = $2 where key = $3 and ($4::timestamptz is null or updated_at = $4::timestamptz) returning key, value, ${ts} as updated_at`, [JSON.stringify(body.value), body.updated_at, keyQ.slice(3), tsQ]);
          return { json: r.rows };
        }
        if (method === "POST") {
          const prefer = req.headers()["prefer"] || "";
          const out = [];
          for (const row of req.postDataJSON()) {
            calls.push({ user, fn: "kv-post", key: row.key });
            const r = await db.as(user, `insert into public.kv (key, value, updated_at) values ($1, $2, $3) on conflict (key) do ${prefer.includes("ignore-duplicates") ? "nothing" : "update set value = excluded.value, updated_at = excluded.updated_at"} returning key, value, ${ts} as updated_at`, [row.key, JSON.stringify(row.value), row.updated_at]);
            out.push(...r.rows);
          }
          return { json: out };
        }
      }
    } catch (e) {
      return { status: 400, json: { message: String(e.message || e) } };
    }
    return { json: [] };
  }
  const compose = async (which) => (await db.query("select public.qlct_compose($1) as v", [which])).rows[0].v;
  return { db, calls, handle, compose };
}

module.exports = { pgServer };
