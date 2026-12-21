# Just.hi nail — Website demo

Website demo cho **Just.hi nail** (Japanese & Korean Nail Nuance): giới thiệu thương hiệu, Nail Studio + đặt lịch,
cửa hàng Nail Tip, Custom Nail, Journal, Contact/FAQ và các chức năng thương mại điện tử dùng chung.

## Chạy thử
Website tĩnh (HTML/CSS/JS thuần, không cần build):

```bash
python3 -m http.server 8000
```
Mở http://localhost:8000. Hoặc bật **GitHub Pages** (Settings → Pages → branch) để có link xem online.

## Cấu trúc
| Trang | File |
| --- | --- |
| Trang chủ | `index.html` |
| About Us | `about.html` |
| Nail Studio (dịch vụ + bảng giá) | `studio.html` |
| Booking 5 bước | `booking.html` |
| Nail Tip (lưới + bộ lọc + size guide) | `nail-tip.html` |
| Chi tiết sản phẩm | `product.html?id=…` |
| Custom Nail (upload → tuỳ chỉnh → đặt lịch) | `custom-nail.html` |
| Journal / bài viết | `journal.html`, `article.html?id=…` |
| Contact / FAQ | `contact.html` |
| Giỏ hàng / Thanh toán (→ Instagram) | `cart.html`, `checkout.html` |
| Theo dõi đơn / Yêu thích / Tài khoản / Tìm kiếm | `order-tracking.html`, `wishlist.html`, `account.html`, `search.html` |
| Chính sách | `policy.html` |
| Quản trị (đăng nhập, phân quyền, nhật ký, CMS) | `admin/` (mở `/admin`); `admin.html` chuyển hướng sang đây |

- `assets/js/data.js` — **nội dung gốc**: sản phẩm, giá, dịch vụ, bài viết, FAQ, thông tin liên hệ.
- `assets/js/cms.js` — áp nội dung sửa trong `/admin` lên các trang (ghi đè dữ liệu, chữ/ảnh/khối nhúng trên trang tĩnh), chế độ biên tập trực quan, đếm lượt truy cập.
- `admin/admin.js` — lõi admin: đăng nhập, phiên, phân quyền, nhật ký, Tổng quan, Quản trị viên, Cài đặt. `admin/admin-content.js` — biên tập trang, bài viết, sản phẩm, dịch vụ/BST/FAQ, media. `admin/admin-ops.js` — đơn hàng, lịch hẹn, Custom Nail, tin nhắn, khách hàng, lượng truy cập.
- `scripts/sync-to-loccoc.py` — chép bản demo sang `loccoc/demo/` (loccoc.com.vn/demo).
- `assets/js/i18n.js` — bản dịch EN / 日本語 (chrome + trang chủ).
- `assets/js/app.js` — header/footer, giỏ hàng, wishlist, tìm kiếm.
- `assets/js/booking.js` — lịch, khung giờ, chống đặt trùng, upload ảnh.
- `assets/css/style.css` — design system.

## Lưu ý bản demo
- Dữ liệu (giỏ hàng, đơn, lịch hẹn, tài khoản, nội dung sửa trong admin) lưu trong **localStorage/IndexedDB** của trình duyệt — chưa có backend, nên thay đổi trong admin chỉ thấy trên trình duyệt đã sửa.
- Admin demo: `owner@justhinail.vn / Owner@2026`, `linh@justhinail.vn / Linh@2026`, `mai@justhinail.vn / Mai@2026`.
- Đăng nhập Google cho khách: chế độ mô phỏng cho tới khi điền Google OAuth Client ID ở Admin → Cài đặt.
- Mã giảm giá demo: `JUSTHI10`, `HELLO50K`. Đơn mẫu: `JH260001` / SĐT `0900000000`.
