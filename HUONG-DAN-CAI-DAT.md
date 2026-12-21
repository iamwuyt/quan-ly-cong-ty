# Hướng dẫn cài đặt, chạy và kiểm thử

Tài liệu này dành cho người cần chạy app quản lý công ty trên máy mình, sửa code, hoặc kiểm tra xem một thay đổi có làm hỏng gì không.

## 1. App gồm những gì

App là một trang web tĩnh (HTML, CSS, JavaScript), không cần máy chủ riêng. Dữ liệu và đăng nhập nằm trên **Supabase** (máy chủ dữ liệu của công ty).

| File | Vai trò |
|---|---|
| `index.html` | **Trang chính** mà người dùng mở: đăng nhập, giao việc, dashboard, cài đặt… Toàn bộ JavaScript của trang nằm sẵn bên trong file này. Đây là bản gốc, sửa code thì sửa ở đây. |
| `app2.js` | Bản sao phần JavaScript của `index.html` (để dễ đọc, dễ so sánh). |
| `hop-dong.html`, `bao-hanh.html`, `ban-giao.html`, `bao-gia-vishiko.html` | Các module Hợp đồng, Bảo hành, Bàn giao, Báo giá. |
| `dang-nhap.html`, `dashboard-hieu-suat.html` | Trang mẫu giao diện đăng nhập và dashboard. |
| `hol.js`, `hol.css` | Trang trí theo ngày lễ. |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Cho phép cài app lên điện thoại (PWA). |
| `build2.py` | Script ghép trang cũ, **đã cũ**, không dùng để tạo `index.html` nữa. |

## 2. Cần cài gì

- **Node.js bản 20 trở lên** (khuyên dùng bản 22): tải tại https://nodejs.org (chọn bản LTS). Cài xong, mở Terminal (Windows: PowerShell) gõ `node -v` để kiểm tra.
- **Git** để tải code: https://git-scm.com.

Chỉ cần mở app để xem thì không bắt buộc Node.js, nhưng chạy kiểm thử thì cần.

## 3. Tải code và cài đặt

```bash
git clone https://github.com/iamwuyt/quan-ly-cong-ty.git
cd quan-ly-cong-ty
npm install
```

`npm install` chỉ cài công cụ kiểm thử (Playwright, acorn), app không phụ thuộc gói nào.

Lần đầu chạy kiểm thử giao diện, cài thêm trình duyệt Chromium cho Playwright:

```bash
npx playwright install chromium
```

## 4. Chạy app trên máy

```bash
npm start
```

Mở trình duyệt vào **http://localhost:8080**. Muốn đổi cổng: `node scripts/serve.js 3000`. Bấm `Ctrl + C` để dừng.

> ⚠️ **Lưu ý:** app chạy trên máy vẫn kết nối tới Supabase **thật** của công ty. Đăng nhập bằng tài khoản thật và sửa dữ liệu là sửa dữ liệu thật. Muốn thử thoải mái thì chạy bộ kiểm thử (mục 5), vì kiểm thử chặn mọi kết nối ra ngoài.

Không nên mở thẳng file `index.html` bằng cách nhấp đúp (đường dẫn `file://`), vì service worker và một số tính năng chỉ chạy qua `http://`.

## 5. Chạy kiểm thử

```bash
npm test              # chạy tất cả
npm run test:unit     # chỉ kiểm thử logic (nhanh, khoảng 2 giây)
npm run test:e2e      # chỉ kiểm thử giao diện bằng trình duyệt (khoảng 15 giây)
```

Xem trình duyệt chạy từng bước: `npx playwright test --headed`. Xem báo cáo sau khi chạy: `npx playwright show-report`.

### Bộ kiểm thử kiểm tra những gì

**Kiểm thử logic** (`tests/unit/`, dùng công cụ có sẵn của Node.js):

- `cu-phap.test.js`: mọi file `.js` và mọi đoạn `<script>` trong các trang `.html` không có lỗi cú pháp. Một dấu ngoặc gõ thiếu là đủ làm trắng cả trang, nên đây là lớp bảo vệ quan trọng nhất.
- `tai-nguyen.test.js`: manifest cài app hợp lệ, biểu tượng có đủ, mọi file ảnh/CSS mà trang trỏ tới đều có trong repo.
- `ham-tien-ich.test.js`: các hàm tính ngày, hạn việc, trễ hạn, bỏ dấu tiếng Việt khi tìm kiếm, chống chèn mã HTML, định dạng tiền.
- `gop-du-lieu.test.js`: phần gộp dữ liệu khi hai người cùng sửa (ví dụ hai người cùng giao việc mới, một người xóa một người sửa), để không mất dữ liệu khi đồng bộ.
- `tach-dong.test.js`: phần tách dữ liệu chung thành từng dòng: sửa một việc chỉ gửi đúng dòng việc đó, thêm thông báo không đụng thông báo người khác, thứ tự danh sách giữ nguyên.

**Kiểm thử máy chủ** (`tests/db/`, chạy Postgres thật ngay trong Node bằng PGlite, không cần cài gì): chạy đúng file `supabase/migrations/20261221_tach_tung_dong.sql` rồi kiểm chuyển dữ liệu cũ, chặn ghi đè khi hai người sửa trùng một dòng, app bản cũ ghi cả khối, sao lưu, khôi phục, đặt lại.

Các hàm được lấy thẳng từ `index.html` (bản người dùng đang chạy), không phải từ bản sao.

**Kiểm thử giao diện** (`tests/e2e/`, dùng Playwright, chạy cả khổ máy tính và khổ điện thoại):

- `trang.spec.js`: mở từng trang, bảo đảm không có lỗi JavaScript; manifest và service worker tải được.
- `dang-nhap.spec.js`: màn hình đăng nhập, báo lỗi khi bỏ trống, sai mật khẩu, tài khoản bị khóa, đăng nhập đúng thì vào trang quản lý và đăng xuất được.
- `tung-dong.spec.js`: hai máy cùng sửa các phần khác nhau hoặc cùng một tài khoản, một máy còn chạy bản app cũ; máy chủ giả chạy Postgres thật với file migration.

Kiểm thử giao diện **chặn mọi kết nối ra ngoài** và giả lập Supabase, nên không đụng tới dữ liệu thật.

### Lỗi đã biết

Bộ kiểm thử phát hiện các lỗi dưới đây. Chúng được đánh dấu "todo"/"fixme" nên không làm kiểm thử báo đỏ; sửa xong thì bỏ đánh dấu để kiểm thử canh luôn:

1. **Bảo mật, đăng nhập bằng mật khẩu mặc định:** khi Supabase từ chối mật khẩu, app chuyển sang kiểu đăng nhập cũ và vẫn cho vào với vai trò Quản lý bằng tài khoản viết sẵn trong code (`ACC` trong `index.html`). Xem `test.fixme` cuối file `tests/e2e/dang-nhap.spec.js`.
2. **Thiếu ảnh trang trí:** `hol.js` và `index.html` trỏ tới `vn-co0.webp`, `vn-co2.webp` nhưng repo không có hai file này (ảnh đàn cò không hiện). Xem `KNOWN_MISSING` trong `tests/unit/tai-nguyen.test.js`.

## 6. Kiểm tra tự động trên GitHub

File `.github/workflows/kiem-thu.yml` tự chạy toàn bộ kiểm thử mỗi khi:

- có pull request mới hoặc đẩy thêm code vào pull request,
- có code được đưa vào nhánh `main`,
- hoặc bấm chạy tay ở tab **Actions** → **Kiểm thử** → **Run workflow**.

Kết quả hiện ngay trong pull request (dấu ✓ xanh hoặc ✗ đỏ). Nếu đỏ, mở mục **Details** để xem kiểm thử nào lỗi; báo cáo Playwright được lưu ở phần **Artifacts** của lần chạy đó (tên `bao-cao-playwright`).

## 7. Quy trình sửa code khuyên dùng

1. Tạo nhánh mới từ `main`.
2. Sửa `index.html` (và chép phần JavaScript tương ứng sang `app2.js` cho khớp).
3. Chạy `npm test` trên máy.
4. Mở pull request, chờ GitHub báo ✓ xanh rồi mới gộp vào `main`.

## 8. Đưa app lên mạng

App là web tĩnh nên đưa lên dịch vụ lưu trữ tĩnh nào cũng được (Netlify, Vercel, Cloudflare Pages, GitHub Pages…): chỉ cần thư mục gốc của repo, không có bước build. Thư mục `node_modules/`, `tests/`, `scripts/` không cần đưa lên.

Trang phải chạy ở **gốc tên miền** (ví dụ `https://ten-mien.vn/`), vì manifest và service worker dùng đường dẫn `/`.

## 9. Lưu dữ liệu chung theo từng dòng (Supabase)

Từ tháng 12/2026 dữ liệu chung (việc, nhân viên, tài khoản, thông báo, nhật ký...) được lưu **mỗi thứ một dòng** trong bảng `qrows`, thay vì một khối lớn trong bảng `kv`. App chỉ gửi dòng mình vừa sửa, kèm số phiên bản đã thấy; hai người sửa hai chỗ khác nhau không bao giờ đè nhau, sửa trùng đúng một chỗ thì app tự gộp.

- Phần máy chủ nằm trong `supabase/migrations/20261221_tach_tung_dong.sql`. Chạy một lần trong Supabase (SQL Editor, dán cả file, bấm Run). File tự sao lưu khối `kv` cũ vào bảng `kv_saoluu_truoc_tach` trước khi chuyển, và chạy lại nhiều lần không sao.
- Khối `kv` main/big **vẫn được giữ**, máy chủ tự dựng lại sau mỗi lần ghi, nên chatbot, sao lưu/khôi phục, đặt lại và máy còn mở bản app cũ vẫn chạy như trước.
- App tự nhận ra máy chủ đã chuyển hay chưa: chưa chạy migration thì app dùng cách lưu cũ.
- Quay lại cách cũ: chạy `supabase/quay-lai-tach-tung-dong.sql`. App tự quay về lưu khối `kv`.
- Khi thêm một phần dữ liệu mới vào `snap()` trong `index.html`, nó tự được lưu nguyên khối một dòng. Muốn tách nó thành từng mục (danh sách có `id`, hoặc bảng theo khóa) thì thêm tên vào `QK_L` / `QK_M` / `QK_ML` trong `index.html` **và** vào hàm `qlct_kind` trong file migration (hai chỗ phải khớp), rồi chạy lại file migration.

