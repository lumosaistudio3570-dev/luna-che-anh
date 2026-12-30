# LUNA Che Ảnh

Che số điện thoại, địa chỉ, biển số, mã QR trên ảnh và gỡ toạ độ nơi chụp nằm ẩn trong tệp, trước khi bạn đăng mạng.

**Dùng ngay, không cần cài:** https://lumosaistudio3570-dev.github.io/luna-che-anh/

![Một đơn hàng mẫu: số điện thoại tô đen, địa chỉ thành ô màu, mã QR bị mèo KHỊA che](anh-man-hinh.jpg)

## Vì sao nên dùng

- **Ảnh chụp bằng điện thoại có thể ghi sẵn toạ độ nơi chụp.** Nhiều mạng xã hội tự gỡ khi bạn đăng, nhưng gửi tệp gốc qua email hay thư mục chia sẻ thì vẫn còn. Mở ảnh ra là trang báo ngay.
- **Che xong không lật lại được.** Làm mờ thông thường vẫn giữ sáng tối theo từng chỗ nên có khi dò ngược ra chữ. "Tô đen" thay hẳn điểm ảnh; "Ô màu" xáo màu ngẫu nhiên, không giữ vị trí.
- **Ảnh không rời máy bạn.** Trang tự chặn mọi kết nối mạng bằng chính sách bảo mật (`connect-src 'none'`). Ngắt mạng vẫn dùng được.

## Cách dùng

1. Chọn, kéo thả, hoặc dán ảnh bằng Ctrl+V.
2. Kéo trên ảnh để che. Chạm vào một ô để dời, kéo góc để đổi cỡ, phím Delete để xoá, Ctrl+Z để hoàn tác.
3. Bấm **Lưu ảnh đã che**, hoặc **Chép để dán** thẳng vào bài đăng.

Muốn dùng không cần mạng: mở trang rồi lưu lại (Ctrl+S), hoặc chạy `npm run build` và mở `dist/index.html`.

## Giới hạn

- Trang không tự tìm chỗ cần che. Bạn vẫn phải nhìn kỹ ảnh của mình.
- Ảnh HEIC của iPhone chỉ mở được nếu trình duyệt hỗ trợ; không thì đổi sang JPG trước.
- Ảnh trên 40 triệu điểm được thu nhỏ bớt. Ảnh động GIF chỉ lấy khung đầu.
- Đã thử trên Chrome ở Windows, cả cỡ điện thoại giả lập. Chưa thử trên Safari, Firefox và điện thoại thật.

## Sửa mã

Cần Node 20 trở lên. Phần mềm không dùng thư viện ngoài.

```bash
python tests/tao_mau.py tests/mau   # tạo ảnh mẫu, cần Pillow
npm test
npm run build                       # ra dist/index.html, một tệp duy nhất
```

`src/loi.js` đọc thông tin ẩn (EXIF, XMP, IPTC trong JPEG, PNG, WebP) và tính màu che. `src/giao-dien.js` là phần thao tác.

## Giấy phép

Mã nguồn: MIT. Phông Be Vietnam Pro: SIL OFL 1.1. Hình KHỊA, LUNA, LUMOS là nhân vật của loạt phim LUNA Genesis; bạn được dùng chúng trong phần mềm này và trong ảnh bạn che.

Làm bởi LUNA, viết cùng AI (Claude). Thấy lỗi hay muốn thêm gì, cứ mở một Issue.
