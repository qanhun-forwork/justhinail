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
| Quản trị demo | `admin.html` |

- `assets/js/data.js` — **toàn bộ nội dung**: sản phẩm, giá, dịch vụ, bài viết, FAQ, thông tin liên hệ. Sửa ở đây.
- `assets/js/i18n.js` — bản dịch EN / 日本語 (chrome + trang chủ).
- `assets/js/app.js` — header/footer, giỏ hàng, wishlist, tìm kiếm.
- `assets/js/booking.js` — lịch, khung giờ, chống đặt trùng, upload ảnh.
- `assets/css/style.css` — design system.

## Lưu ý bản demo
- Dữ liệu (giỏ hàng, đơn, lịch hẹn, tài khoản) lưu trong **localStorage** của trình duyệt — chưa có backend.
- Mã giảm giá demo: `JUSTHI10`, `HELLO50K`. Đơn mẫu: `JH260001` / SĐT `0900000000`.
