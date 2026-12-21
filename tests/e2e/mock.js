// Chặn mọi kết nối ra ngoài (Supabase, CDN, Google Fonts) để kiểm thử chạy ổn định,
// không đụng vào dữ liệu thật của công ty. Có thể giả lập phản hồi của Supabase.
const SUPABASE = /\.supabase\.co\//;

async function isolate(page, { supabase } = {}) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route((url) => url.hostname !== "localhost", async (route) => {
    const url = route.request().url();
    if (supabase && SUPABASE.test(url)) {
      const res = await supabase(route.request());
      if (res) return route.fulfill({ contentType: "application/json", status: res.status || 200, body: JSON.stringify(res.json ?? {}) });
    }
    return route.abort();
  });
  return errors;
}

module.exports = { isolate };
