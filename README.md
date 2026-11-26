# SHOPMATE AI

Website bán quần áo online (giao diện tiếng Việt, tiền tệ VNĐ), tông màu đen và xanh dương nhạt.
Đây là **bản demo giao diện** viết bằng HTML, CSS và JavaScript thuần, không cần cài thư viện.

## Có gì trong dự án

- Trang chủ dạng "runway": 6 set đồ, bấm điểm ghim để xem sản phẩm, thêm cả set vào giỏ.
- Cửa hàng: 12 sản phẩm, chọn size, hiển thị còn hàng/hết hàng, giỏ hàng, không cho mua quá tồn kho.
- Đặt hàng thanh toán khi nhận hàng (COD), xem đơn của tôi.
- Khu quản trị cho admin: xem đơn, đổi trạng thái, sửa giá, tồn kho, ẩn sản phẩm.
- Form liên hệ (mở ứng dụng email của khách).

## Chạy thử trên máy

Cần Python hoặc Node (một trong hai). Mở terminal trong thư mục dự án:

```
python -m http.server 8000
```

Rồi mở http://localhost:8000. Không mở trực tiếp file `index.html` bằng cách bấm đúp, vì trình duyệt sẽ chặn việc tải `native-catalog.json`.

## Đưa lên GitHub Pages

Settings → Pages → chọn nhánh `main`, thư mục `/ (root)`.

## Giới hạn hiện tại (hãy đọc)

- **Chưa có backend thật.** Phần đặt hàng, tài khoản admin/khách chỉ chạy khi trang được mở trong môi trường claude.ai Artifact (dùng khả năng lưu dữ liệu của nền tảng đó). Trên GitHub Pages hoặc máy bạn, trang chỉ hiển thị sản phẩm và giỏ hàng, bước đặt hàng sẽ báo cần đăng nhập.
- **Chưa có thanh toán trực tuyến** (VNPay/MoMo). Chỉ có COD ở mức demo.
- Giá VNĐ là **giá mẫu** (quy đổi 1 USD = 25.000₫ từ dữ liệu gốc). Hãy thay trong `native-catalog.json`.
- Việc kiểm tra giá và tồn kho đang làm ở trình duyệt, **không đủ an toàn để bán hàng thật**.
- Danh mục ở thanh trên và các link chính sách ở footer mới là giao diện, chưa bấm được.

## Hướng phát triển

Theo thứ tự gợi ý: backend Django + PostgreSQL (sản phẩm, tài khoản, giỏ hàng, tồn kho) → thanh toán VNPay/MoMo sandbox → trang quản trị đầy đủ → chatbot AI tư vấn dựa trên dữ liệu sản phẩm thật.

## Cấu trúc

```
index.html            trang chính
style.css             giao diện
app.js                phần runway (set đồ, ghim, bấm vào sản phẩm)
shop.js               cửa hàng, giỏ hàng, đơn hàng, admin, form liên hệ
native-catalog.json   dữ liệu sản phẩm và set đồ
assets/               ảnh và font
```

## Giấy phép

- **Mã nguồn**: MIT, xem file `LICENSE`.
- **Ảnh và dữ liệu mẫu** trong `assets/` và `native-catalog.json`: chỉ là ảnh giữ chỗ cho bản demo, **không** nằm trong giấy phép MIT. Hãy thay bằng ảnh của bạn trước khi dùng cho cửa hàng thật. Chi tiết trong `CREDITS.md`.
