# Thiệp Giáng Sinh Cá Nhân Hóa
Web tĩnh nhẹ điện thoại, không cần backend, có thể mở trực tiếp trên máy hoặc đưa lên **GitHub Pages** để gửi qua link.

## Cấu trúc dự án

- [`config.js`](./config.js) — **File duy nhất bạn cần sửa**: toàn bộ lời chúc, dòng thời gian, những điều nhỏ nhớ về Mèo Con, gợi ý buổi tối Noel, 6 thẻ lời chúc, danh sách ảnh 3D, tài khoản/mật khẩu, phiếu hẹn mùa đông và cấu hình nhạc nền.
- [`index.html`](./index.html) — Cấu trúc màn đăng nhập, phong bì niêm phong sáp, nội dung thiệp đầy đủ và modal ghi chú bí mật.
- [`style.css`](./style.css) — Giao diện Giáng sinh trầm ấm (`#141110` → `#241715` → `#1b2621`, vàng nến `#f3cfa0`, đỏ rượu vang `#9e3b33`, kem ngà `#f7efe6`) với kính mờ có fallback.
- [`app.js`](./app.js) — Bộ **iOS spring solver** tự viết (`requestAnimationFrame`), **1 `<canvas>` tuyết & bokeh** tối ưu pin/mobile, hộp nhạc Web Audio API (tắt mặc định), đếm ngày kể từ `18/12/2026`, lưu **Phiếu hẹn mùa đông** bằng `localStorage`.
- [`gallery.html`](./gallery.html), [`gallery.css`](./gallery.css), [`gallery.js`](./gallery.js) — **Phòng ảnh kỷ niệm 3D** (CSS 3D carousel thuần, không dùng thư viện nặng). Trang này **chỉ được tải khi bấm vào nút mở ảnh 3D**, hoàn toàn không tốn CPU khi đọc thiệp chính. Hỗ trợ kéo xoay và xem lớn; danh sách ảnh được cấu hình tĩnh trong `gallery3d.memories` ở `config.js`.

## Tài khoản đăng nhập mặc định
Bạn đổi trực tiếp trong phần `auth` của [`config.js`](./config.js). Nếu đưa repo lên GitHub ở chế độ **Public**, bạn nên điền `passwordHash` (mã SHA-256 của mật khẩu) và để trống `password` để không lộ mật khẩu dạng chữ thường trong mã nguồn.

## Đưa lên GitHub Pages để gửi link

1. Tạo một repository mới trên GitHub và push các file `index.html`, `style.css`, `app.js`, `config.js`, `gallery.html`, `gallery.css`, `gallery.js` cùng thư mục `audio/` (đặc biệt là `audio/noel.mp3`). Nếu thiếu file nhạc, trang sẽ tự chuyển sang hộp nhạc Web Audio API khi trình duyệt hỗ trợ. Không cần push `PROMPT.md`.
2. Vào **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Chọn nhánh `main` (thư mục `/ (root)`) rồi bấm **Save**. Chờ 1–2 phút sẽ có link dạng `https://<ten-github>.github.io/<ten-repo>/` để gửi cho Lan Phương.

> Lưu ý: Vì là web tĩnh hoàn toàn (không backend), lớp đăng nhập hoạt động ở phía trình duyệt để tạo cảm giác riêng tư và bất ngờ khi mở thiệp, không thay thế bảo mật server cho dữ liệu nhạy cảm.