# HANDOFF — Just.hi nail website

> File này được cập nhật song song ở repo (`HANDOFF.md`) và ở máy local
> `C:\Users\qanhu\OneDrive\Desktop\Justhinail\HANDOFF.md`, để có thể tiếp tục làm việc trên máy khác.
> (Các phiên Claude Code chạy trên cloud không ghi được vào ổ máy Windows: sau mỗi phiên,
> hãy `git pull` rồi copy file này về thư mục local, hoặc mở phiên Claude Code ngay trên máy.)

## Mục tiêu
Website demo cho tiệm nail **Just.hi nail**, theo brief `Nội dung_ Brief Website Just.hi nail.md` (ở gốc repo).

## Trạng thái hiện tại (cập nhật 2026-12-21)
**Website demo v1 đã hoàn thành**: 18 trang tĩnh (HTML/CSS/JS thuần), chạy được ngay, không cần build.
Xem `README.md` để biết cấu trúc và cách chạy.

**Link demo công khai:** https://loccoc.com.vn/demo/ (thư mục `demo/` trong repo `qanhun-forwork/loccoc`, Vercel tự deploy khi push `master`; có noindex).
Trang quản trị: https://loccoc.com.vn/demo/admin
Cập nhật demo: sửa ở repo này, chạy `python3 scripts/sync-to-loccoc.py <đường dẫn repo loccoc>` (tự chép + thêm noindex + script thêm dấu `/`), rồi commit và push `master` của loccoc.

**Triển khai Vercel riêng (repo này):** Vercel → Add New → Project → Import `qanhun-forwork/justhinail` → Framework Preset "Other", không cần Build Command / Output Directory → Deploy. Nhánh production: `claude/exciting-lovelace-3mbyil` (nhánh duy nhất của repo). `.vercelignore` chặn các file `.md` và `scripts/` (brief, handoff không bị công khai); `vercel.json` thêm noindex cho `/admin`.
Nội dung đã sửa trong admin nằm ở trình duyệt theo từng tên miền: muốn mang sang tên miền mới thì vào admin cũ → Cài đặt → "Xuất file sao lưu", rồi vào admin mới → "Nhập từ file".

**Bản xem trước online (riêng tư, chỉ chủ tài khoản thấy):** https://claude.ai/artifact/3FLxWw2g1RbQ8Hh94f49iU
(Artifact slug `1232fd38-9d44-45fe-a23b-80bb8284ba3d`. Khi sửa code, đăng lại bằng cùng slug để cập nhật link này.)

### Đã làm
- [x] Đọc brief, sitemap và ảnh tham khảo trong brief.
- [x] Lấy **logo thật** (Drive: "Logo tách nền") → `assets/img/brand/` (đã tách nền, đổi sang tông xám ấm).
- [x] Lấy **30 ảnh nail thật** (Drive: "Winter Collection", định dạng HEIC) → chuyển JPG → `assets/img/products/`.
      Có 3 mẫu thật: Cocoa Rosé, Merry Little Things, Winter Ash, kèm ảnh bảng mẫu và hộp quà.
- [x] Ảnh bổ sung từ Unsplash (17 ảnh) → `assets/img/stock/`, có nguồn ở `CREDITS.md`.
- [x] Các trang chính: Home, About Us, Nail Studio, Nail Tip, Custom Nail, Journal, Contact/FAQ.
- [x] Trang chức năng: Search, Account, Wishlist, Cart, Checkout, Order Tracking, Booking, Policy, Admin (demo).
- [x] Booking 5 bước: chọn dịch vụ → mẫu (có sẵn + upload) → lịch & khung giờ (**chặn đặt trùng**) → thông tin → xác nhận (+ file .ics).
- [x] Custom Nail: upload nhiều ảnh (JPG/PNG/WEBP, kéo thả, xoá/thay, ghi chú) → tuỳ chỉnh → đặt lịch → thông báo đúng câu chữ trong brief.
- [x] Nail Tip: lọc theo bộ sưu tập / phong cách / màu / dáng / độ dài / giá / mới / nổi bật; sắp xếp; phân trang.
- [x] Sản phẩm: chọn size XS–L hoặc **Custom Size từng móng (10 ô)**, dáng (có icon), độ dài, số lượng, ghi chú; bảng size + hướng dẫn đo; Sizing Kit.
- [x] Checkout **đưa về Instagram** (theo trao đổi trong brief): tạo mã đơn → sao chép nội dung → mở IG DM; thanh toán trước 100%.
- [x] Bỏ Single Nails (theo ghi chú trong brief).
- [x] Đổi ngôn ngữ VI / EN / JP (đã dịch header, footer, trang chủ, tiêu đề các trang).
- [x] Responsive (đã kiểm tra trên iPhone 13), đã chạy test luồng đầy đủ bằng Playwright, không có lỗi JS.
- [x] **Trang quản trị `/admin`** (`admin/`), bản demo chạy trên trình duyệt:
      - Đăng nhập admin (mật khẩu băm SHA-256 + salt, khoá 5 phút sau 5 lần sai, tự đăng xuất khi không hoạt động, mặc định 30 phút).
      - Phân quyền: **Admin cấp cao nhất** có toàn quyền, tạo/sửa/khoá/xoá admin cấp dưới, cấp quyền theo 12 mục (có mẫu nhanh "Biên tập nội dung", "Bán hàng & CSKH"…), đặt lại mật khẩu, **kết thúc phiên** đang mở.
      - Theo dõi: phiên đăng nhập (bắt đầu, kết thúc, thời lượng, lý do kết thúc, thiết bị), nhật ký mọi thao tác, bài đăng theo chỉ tiêu tháng, đơn/lịch/custom do ai xử lý (kèm lịch sử), xuất CSV.
      - **Biên tập trang trực quan**: mở trang thật trong khung, bấm vào chữ để sửa, gắn/bỏ link, đổi ảnh, ẩn khối, chèn ảnh/video/YouTube/khối nhúng/link ngoài.
      - Bài viết: trình soạn thảo có ảnh, video tải lên, YouTube, Vimeo, TikTok, Instagram, Facebook, Spotify, Google Maps, mã `<iframe>`, thẻ link ngoài; nháp / chờ duyệt / đăng / hẹn giờ.
      - Sản phẩm (thêm, sửa, ẩn, sắp xếp ảnh), bảng giá dịch vụ, bộ sưu tập, FAQ, thư viện media, đơn hàng, lịch hẹn, Custom Nail, tin nhắn, khách hàng, lượng truy cập, cài đặt website, sao lưu/nhập dữ liệu JSON.
      - Tài khoản demo: `owner@justhinail.vn / Owner@2026` (cấp cao nhất), `linh@justhinail.vn / Linh@2026` (nội dung), `mai@justhinail.vn / Mai@2026` (bán hàng). Lịch sử phiên/nhật ký 14 ngày và lượt truy cập 30 ngày là **dữ liệu mẫu**.
- [x] Khách hàng **đăng nhập bằng Google** (`account.html`): khi chưa có Google Client ID thì chạy chế độ mô phỏng (nhập tên + Gmail, không hỏi mật khẩu); điền Client ID ở Admin → Cài đặt là dùng Google Sign-In thật.
- [x] Favicon đổi sang **chữ J màu trắng trên nền tròn màu mực** (`favicon-64.png`, `favicon-32.png`, `apple-touch-icon.png`); có thêm `logo-mark-white.png` (trắng, nền trong suốt) để dùng trên nền tối. Logo trên header giữ nguyên.

### Giới hạn của bản demo admin (cần làm khi chạy thật)
- Dữ liệu admin, nội dung đã sửa, ảnh/video tải lên đều lưu trên **trình duyệt của người sửa** (localStorage + IndexedDB, ~5 MB). Khách xem web trên máy khác **chưa thấy** thay đổi; các admin dùng máy khác nhau **chưa thấy nhau**.
- Đăng nhập kiểm tra ngay trên trình duyệt nên **chưa phải bảo mật thật**.
- Để chạy thật cần backend: lưu nội dung, tài khoản, phiên, nhật ký, file media và xác minh Google ID token trên máy chủ. Các lựa chọn: Supabase/Firebase (nhanh), Google Apps Script + Sheet (giống dự án Lộc Cộc), hoặc CMS có sẵn.
- Đăng nhập Google thật cần tạo OAuth Client ID trên Google Cloud Console và thêm tên miền vào "Authorized JavaScript origins".

### Cần khách hàng cung cấp / quyết định
- [ ] **Địa chỉ Studio**, email chính thức, giờ mở cửa thật, thông tin tài khoản ngân hàng (`assets/js/data.js` → `STORE`).
- [ ] Nền tảng thương hiệu: tầm nhìn, sứ mệnh, câu chuyện, slogan (brief để trống, website đang dùng **nội dung demo**, slogan tạm "Little nuance, lasting love.").
- [ ] Brand guideline trên Canva (`canva.link/1hv0z4sduqoxb0p`): **không truy cập được** (chưa được chia sẻ cho tài khoản Canva đang kết nối). Màu và font hiện lấy theo logo và ảnh sản phẩm.
- [ ] Bảng giá dịch vụ thật (hiện là giá demo) và giá Nail Tip thật.
- [ ] Ảnh thật cho các bộ sưu tập Hoa / Nuance Nhật / Inspo Hàn (hiện dùng ảnh Unsplash, sản phẩm có ghi chú "ảnh minh hoạ demo").
- [ ] Trang tham khảo bảng giá naeilnailbar.com: **không mở được** từ môi trường cloud, nên bảng giá đang làm theo kiểu menu (tên — giá, mô tả, thời lượng). Cần xem lại cho khớp ý chị.
- [ ] Cổng thanh toán cho khách quốc tế (PayPal / Wise / Stripe…).

### Bước tiếp theo đề xuất
1. Khách xem demo và góp ý → chỉnh giao diện và nội dung.
2. Chọn backend cho admin (xem mục giới hạn ở trên) để nội dung sửa trong admin hiện cho mọi khách và nhiều admin dùng chung; hoặc chọn nền tảng có sẵn (Shopify / WooCommerce / Haravan).
3. (Đã có link demo tại loccoc.com.vn/demo/; khi có tên miền riêng thì deploy repo này lên Vercel/Netlify.)

## Chạy thử
```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```
Dữ liệu demo nằm trong localStorage. Mã giảm giá: `JUSTHI10`, `HELLO50K`. Đơn mẫu: `JH260001` / `0900000000`.
Trang quản trị: http://localhost:8000/admin (tài khoản demo ở trên). Admin → Cài đặt → "Xoá toàn bộ dữ liệu demo" để làm lại từ đầu.

## Nhánh làm việc
- `claude/exciting-lovelace-3mbyil`

## Nhật ký
- 2026-12-16: Tạo HANDOFF.md. Mở mạng cho Unsplash/Pexels.
- 2026-12-16: Đọc brief, lấy logo và 30 ảnh thật từ Google Drive, dựng website demo v1 (18 trang), test desktop và mobile.
- 2026-12-16: Thêm bộ nhớ an toàn và xác nhận bằng 2 lần bấm; tạo bản xem trước online (link ở trên).
- 2026-12-16: Đưa bản demo lên https://loccoc.com.vn/demo/ (commit 0593870 trên master của loccoc).
- 2026-12-21: Làm trang quản trị `/admin` (phân quyền, phiên, nhật ký, biên tập trang trực quan, bài viết có nhúng YouTube, sản phẩm, media, vận hành, thống kê), thêm đăng nhập Google cho khách, đổi favicon sang màu trắng. Thêm `scripts/sync-to-loccoc.py`, đã đồng bộ lên loccoc.com.vn/demo.
- 2026-12-23: Thêm `.vercelignore` + `vercel.json` để deploy repo này thành một project Vercel riêng.
