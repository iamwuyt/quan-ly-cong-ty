// Máy chủ Supabase giả cho bảng kv: nhớ dữ liệu giữa các lần gọi và làm đúng như PostgREST
// với các kiểu gọi app đang dùng (đọc, PATCH có điều kiện updated_at, POST upsert).
// Dùng để kiểm thử chuyện nhiều người cùng sửa mà không đụng dữ liệu thật.
function kvServer(initial = {}) {
  const rows = new Map(Object.entries(initial)); // key -> { value, updated_at }
  const writes = []; // các lần ghi thành công: { key, method }
  const sameTs = (a, b) => new Date(a).getTime() === new Date(b).getTime();
  const out = (key) => ({ key, value: rows.get(key).value, updated_at: rows.get(key).updated_at });

  function handle(req) {
    const url = new URL(req.url());
    const p = url.pathname;
    if (p.includes("/auth/v1/token")) return { json: { access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: "u1" } } };
    if (p.includes("/rest/v1/members")) return { json: [{ username: "iamwuyt", locked: false }] };
    // máy chủ chưa chạy migration tách từng dòng: PostgREST báo 404 cho hàm chưa có, app phải tự dùng cách cũ
    if (p.includes("/rest/v1/rpc/")) return { status: 404, json: { code: "PGRST202", message: "Could not find the function" } };
    if (!p.endsWith("/rest/v1/kv")) return { json: [] };

    const keyQ = url.searchParams.get("key") || "";
    const method = req.method();
    if (method === "GET") {
      let keys = [];
      if (keyQ.startsWith("in.(")) keys = keyQ.slice(4, -1).split(",");
      else if (keyQ.startsWith("eq.")) keys = [keyQ.slice(3)];
      return { json: keys.filter((k) => rows.has(k)).map(out) };
    }
    if (method === "PATCH") {
      const key = keyQ.slice(3);
      const tsQ = (url.searchParams.get("updated_at") || "").slice(3);
      const body = req.postDataJSON();
      if (!rows.has(key) || (tsQ && !sameTs(rows.get(key).updated_at, tsQ))) return { json: [] };
      rows.set(key, { value: body.value, updated_at: body.updated_at });
      writes.push({ key, method });
      return { json: [out(key)] };
    }
    if (method === "POST") {
      const prefer = req.headers()["prefer"] || "";
      const res = [];
      for (const r of req.postDataJSON()) {
        if (rows.has(r.key) && prefer.includes("ignore-duplicates")) continue;
        rows.set(r.key, { value: r.value, updated_at: r.updated_at });
        writes.push({ key: r.key, method });
        res.push(out(r.key));
      }
      return { json: res };
    }
    return { json: [] };
  }
  return { rows, writes, handle };
}

module.exports = { kvServer };
