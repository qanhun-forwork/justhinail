# HANDOFF — Just.hi nail website

> File này được cập nhật song song ở repo (`HANDOFF.md`) và ở máy local
> `C:\Users\qanhu\OneDrive\Desktop\Justhinail\HANDOFF.md`, để có thể tiếp tục làm việc trên máy khác.
> (Các phiên Claude Code chạy trên cloud không ghi được vào ổ máy Windows: sau mỗi phiên,
> hãy `git pull` rồi copy file này về thư mục local, hoặc mở phiên Claude Code ngay trên máy.)

## Mục tiêu
Website demo cho tiệm nail **Just.hi nail**, theo brief `Nội dung_ Brief Website Just.hi nail.md` (ở gốc repo).

## Trạng thái hiện tại (cập nhật 2026-12-23)
**Website (18 trang + trang quản trị `/admin`) đang chạy trên Vercel**, deploy thẳng từ thư mục trên máy bằng Vercel CLI, không qua GitHub.
- Project Vercel: `justhinail-web`. Link: **https://justhinail-web.vercel.app/**
- Trang quản trị: **https://justhinail-web.vercel.app/admin** (tài khoản demo ở mục "Đã làm").
- Website HTML/CSS/JS thuần, không cần build. Xem `README.md` để biết cấu trúc.

**Bản demo cũ ở loccoc.com.vn/demo đã gỡ** (commit 58957eb trên master của `qanhun-forwork/loccoc`). Không còn đồng bộ sang loccoc.

### Cách cập nhật website trên Vercel
1. Bản code mới nhất của website: file ZIP Claude gửi (`justhinail-web.zip`), hoặc repo `qanhun-forwork/justhinail` nếu còn giữ.
2. Giải nén, chép đè vào thư mục đã deploy lần đầu (thư mục đó có sẵn `.vercel/` để nhớ project).
3. Mở cửa sổ lệnh trong thư mục đó, chạy `vercel --prod`.

Lần đầu trên máy mới: cài Node.js LTS, chạy `npm i -g vercel`, `vercel login`, rồi `vercel --prod`.
Khi CLI hỏi: Link to existing project → **Y**, chọn `justhinail-web`.

**Không đưa lên web:** brief, `HANDOFF.md`, `README.md`, `scripts/`. ZIP chỉ chứa `*.html`, `admin/`, `assets/`, `vercel.json`.
Nếu deploy từ thư mục repo đầy đủ thì `.vercelignore` đã chặn các file này. `vercel.json` thêm noindex cho `/admin`.

**Dữ liệu sửa trong admin** nằm trong trình duyệt theo từng tên miền, nên không tự sang tên miền mới.
Muốn mang sang: vào admin cũ → Cài đặt → "Xuất file sao lưu", rồi vào admin mới → "Nhập từ file".

**Repo GitHub `qanhun-forwork/justhinail`:** vẫn còn (công khai). Chủ dự án định bỏ GitHub; chưa quyết chuyển sang riêng tư hay xoá.
Nếu xoá, giữ lại bản ZIP mới nhất và file này trong `C:\Users\qanhu\OneDrive\Desktop\Justhinail`.

**Bản xem trước riêng tư trên Claude (cũ, có thể đã lỗi thời):** https://claude.ai/artifact/3FLxWw2g1RbQ8Hh94f49iU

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
3. Khi có tên miền riêng: Vercel → project justhinail-web → Settings → Domains → thêm tên miền, rồi trỏ DNS theo hướng dẫn của Vercel.

## Chạy thử
```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```
Dữ liệu demo nằm trong localStorage. Mã giảm giá: `JUSTHI10`, `HELLO50K`. Đơn mẫu: `JH260001` / `0900000000`.
Trang quản trị: http://localhost:8000/admin (tài khoản demo ở trên). Admin → Cài đặt → "Xoá toàn bộ dữ liệu demo" để làm lại từ đầu.

## Nhánh làm việc (GitHub, nếu còn giữ repo)
- `claude/exciting-lovelace-3mbyil`

## Nhật ký
- 2026-12-16: Tạo HANDOFF.md. Mở mạng cho Unsplash/Pexels.
- 2026-12-16: Đọc brief, lấy logo và 30 ảnh thật từ Google Drive, dựng website demo v1 (18 trang), test desktop và mobile.
- 2026-12-16: Thêm bộ nhớ an toàn và xác nhận bằng 2 lần bấm; tạo bản xem trước online (link ở trên).
- 2026-12-16: Đưa bản demo lên https://loccoc.com.vn/demo/ (commit 0593870 trên master của loccoc).
- 2026-12-21: Làm trang quản trị `/admin` (phân quyền, phiên, nhật ký, biên tập trang trực quan, bài viết có nhúng YouTube, sản phẩm, media, vận hành, thống kê), thêm đăng nhập Google cho khách, đổi favicon sang màu trắng. Thêm `scripts/sync-to-loccoc.py`, đã đồng bộ lên loccoc.com.vn/demo.
- 2026-12-23: Thêm `.vercelignore` + `vercel.json` để deploy repo này thành một project Vercel riêng.
- 2026-12-23: Chuyển website sang host trực tiếp trên Vercel (deploy bằng Vercel CLI từ file ZIP, không qua GitHub). Gỡ bản demo khỏi loccoc.com.vn/demo. Bỏ `scripts/sync-to-loccoc.py`.
- 2026-12-23: Website đã lên Vercel tại https://justhinail-web.vercel.app/ (project `justhinail-web`).
