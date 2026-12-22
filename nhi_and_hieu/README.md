# Nhi & Hiếu — Đài Ký Ức Tương Tác

Trang web tĩnh HTML/CSS/JS (không cần công cụ build) hiển thị cuốn phim ký ức tương tác, tối ưu sẵn cho **GitHub Pages** (`github.io`) và mở trực tiếp file `index.html` trên máy tính.

Ngôn ngữ mặc định là **Tiếng Việt** (`vi-VN`), hỗ trợ tìm kiếm tiếng Việt không dấu (ví dụ gõ `da lat` vẫn tìm ra `Đà Lạt`) và kèm nút chuyển đổi nhanh `VI / EN` tùy chọn.

## Tính năng nổi bật

- **Tự động sắp xếp theo thời gian**: Thêm kỷ niệm theo bất kỳ thứ tự nào — trang tự động sắp từ **mới nhất ở trên, cuộn dần về xưa nhất** và gom nhóm thành các Chương Năm mà không bị lệch múi giờ.
- **Tùy biến 100% văn bản, giao diện & 8 tông màu Giáng Sinh / Lãng Mạn**: Mọi chữ hiển thị, tiêu đề, lời dẫn theo năm, âm thanh nền, ngôn ngữ và 8 tông màu chủ đạo — mặc định là **Đêm Giáng Sinh Tuyết Rơi** (`christmas-eve`) kèm hiệu ứng tuyết rơi vỡ lấp lánh khi chạm/di chuột & dây đèn Giáng Sinh, cộng thêm **Tuyết Trắng Đêm Đông** (`winter-wonderland`) và 6 tông lãng mạn (**Hoa Hồng Nhung**, **Hồng Phấn Hoàng Hôn**, **Ánh Nến Champagne**, **Hoàng Hôn Oải Hương**, **Đào Phai Nắng Mai**, **Rạp Phim Cổ Điển** — đầy đủ Sáng & Tối) — đều cấu hình trong [`config/site.config.js`](./config/site.config.js) (`theme.defaultTone`, `theme.enableSeasonalEffects`, `theme.tones`) và đổi trực tiếp trên thanh đầu trang.
- **Ba cách thăm lại kỷ niệm**:
  1. **Dòng Thời Gian Điện Ảnh**: Chuyển màu không khí mượt khi cuộn, thanh thời gian dọc bên phải, hiệu ứng nghiêng ánh sáng 3D, bố cục đa dạng (`cinema-wide`, `editorial-left`, `editorial-right`, `diptych`, chồng ảnh `polaroid-spread` lật tay) và lưu mục Yêu thích.
  2. **Bàn Kỷ Niệm Tương Tác (Playground)**: Kéo thả tự do các tấm Polaroid nối với nhau bằng sợi chỉ thời gian màu vàng (`Xếp Vòng Cung` / `Rải Ảnh Ngẫu Nhiên` / di chuyển bằng phím mũi tên).
  3. **Chiếu Phim Tự Động (Cinema Reel)**: Trình chiếu toàn màn hình hiệu ứng Ken Burns, đổi tốc độ, đảo chiều Mới → Xưa / Xưa → Mới và bật/tắt nhạc nền dịu nhẹ.
- **Trình xem ảnh Lightbox chuẩn `<dialog>`**: Phóng to ảnh, dải ảnh thu nhỏ (filmstrip), ẩn/hiện phần ghi chép, vuốt cảm ứng và phím tắt (`←`/`→`, `Z`, `I`, `Esc`).

---

## Ba cách cập nhật ảnh & kỷ niệm tiện lợi

### Cách 1 — Sửa trực tiếp file cấu hình (Nhanh nhất)
1. Đặt ảnh vào thư mục `memories/` (hoặc `assets/`).
2. Thêm mục mới vào [`config/memories.config.js`](./config/memories.config.js) với `date` (`"YYYY-MM-DD"`, `"YYYY-MM"` hoặc `"YYYY"`), `title`, `story` và `photos`.
3. Chỉnh bất kỳ văn bản tĩnh, lời dẫn năm hay màu sắc nào trong [`config/site.config.js`](./config/site.config.js) (đặt `meta.enableLanguageToggle: false` nếu muốn ẩn nút `VI / EN`).
4. Commit & push lên GitHub Pages.

### Cách 2 — Dùng Studio trực quan ngay trên trình duyệt
1. Nhấn biểu tượng **cây bút** ở góc phải trên cùng (hoặc mở `index.html?studio=1` / nhấn `Shift + E`).
2. Kéo thả ảnh từ máy tính để xem trước cách trang tự sắp xếp và hiển thị.
3. Vào tab **Xuất File Cấu Hình** để tải `memories.config.js` / `site.config.js` và lưu vào thư mục `config/`.

### Cách 3 — Tự động quét thư mục bằng script
1. Nhân bản `memories/_template/` thành thư mục có ngày, ví dụ `memories/2026-12-25-chuyen-di-mua-dong/`.
2. Thả ảnh vào đó và sửa `memory.json` (hoặc viết `note.md`).
3. Chạy:
   ```bash
   node scripts/sync-memories.mjs --merge
   ```
