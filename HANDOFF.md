# HANDOFF — Just.hi nail website

> File này được cập nhật song song ở repo (`HANDOFF.md`) và ở máy local
> `C:\Users\qanhu\OneDrive\Desktop\Justhinail\HANDOFF.md`, để có thể tiếp tục làm việc trên máy khác.
> (Các phiên Claude Code chạy trên cloud không ghi được vào ổ máy Windows: sau mỗi phiên,
> hãy `git pull` rồi copy file này về thư mục local, hoặc mở phiên Claude Code ngay trên máy.)

## Mục tiêu
Website demo cho tiệm nail **Just.hi nail**, theo brief `Nội dung_ Brief Website Just.hi nail.md` (ở gốc repo).

## Trạng thái hiện tại (cập nhật 2026-12-16)
**Website demo v1 đã hoàn thành**: 18 trang tĩnh (HTML/CSS/JS thuần), chạy được ngay, không cần build.
Xem `README.md` để biết cấu trúc và cách chạy.

**Link demo công khai:** https://loccoc.com.vn/demo/ (thư mục `demo/` trong repo `qanhun-forwork/loccoc`, Vercel tự deploy khi push `master`; có noindex).
Cập nhật demo: sửa ở repo này, rồi chép `*.html` + `assets/` sang `loccoc/demo/`, giữ dòng meta robots ở mọi trang và đoạn script thêm dấu `/` đầu `demo/index.html`, rồi push `master` của loccoc.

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
2. Chọn nền tảng thật: Shopify / WooCommerce / Haravan, hoặc code riêng + backend (đặt lịch, quản trị, email xác nhận).
3. (Đã có link demo tại loccoc.com.vn/demo/; khi có tên miền riêng thì deploy repo này lên Vercel/Netlify.)

## Chạy thử
```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```
Dữ liệu demo nằm trong localStorage. Mã giảm giá: `JUSTHI10`, `HELLO50K`. Đơn mẫu: `JH260001` / `0900000000`. Trang quản trị: `admin.html`.

## Nhánh làm việc
- `claude/exciting-lovelace-3mbyil`

## Nhật ký
- 2026-12-16: Tạo HANDOFF.md. Mở mạng cho Unsplash/Pexels.
- 2026-12-16: Đọc brief, lấy logo và 30 ảnh thật từ Google Drive, dựng website demo v1 (18 trang), test desktop và mobile.
- 2026-12-16: Thêm bộ nhớ an toàn và xác nhận bằng 2 lần bấm; tạo bản xem trước online (link ở trên).
- 2026-12-16: Đưa bản demo lên https://loccoc.com.vn/demo/ (commit 0593870 trên master của loccoc).
