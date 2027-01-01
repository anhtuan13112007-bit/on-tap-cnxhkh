# AT CNXHKH — Ôn tập Chủ nghĩa xã hội khoa học

Web tự học môn Chủ nghĩa xã hội khoa học, soạn theo hướng dẫn ôn tập K49 (thi tự luận 90 phút, 3 câu, 7 ý, được dùng tài liệu giấy).

**Xem web:** https://anhtuan13112007-bit.github.io/on-tap-cnxhkh/

| Chương | Trang giáo trình | Bài giảng | Trắc nghiệm | Đề tự luận | Video giải đề |
|---|---|---|---|---|---|
| 1. Nhập môn CNXHKH | 11–47 | 15 bài | 43 câu | 1 đề (10 điểm) | 7 video, 15 phút |
| 2. Sứ mệnh lịch sử của giai cấp công nhân | 48–79 | 15 bài | 45 câu | 1 đề (10 điểm) | 7 video, 14 phút |
| 3 – 7 | | chưa làm | | | |

## Web có gì

- **Ô tra cứu** (phím `/`): dán câu hỏi của đề, web chỉ ra số trang cần mở, ý phải có và mức độ cần viết. Gõ số trang để xem trang đó có gì.
- **Bài giảng**: ví dụ đời sống → lý thuyết giáo trình → cách vận dụng khi thi → câu hỏi dừng hình. Khung bên phải tự chuyển theo trang giáo trình đang giảng.
- **Trắc nghiệm**: có lời giải và số trang đối chiếu; câu sai được giữ lại để luyện.
- **Đề tự luận**: tính giờ, thang điểm để tự chấm, bài viết mẫu và **video giải từng ý**: đọc đề → thử trả lời → mở trang → viết bài kèm điểm → soát lỗi.
- **Bảng tra để in** (`#/c1/in`): mang vào phòng thi.

Bài làm và tiến độ lưu trong trình duyệt của máy đang dùng.

## Chạy trên máy

Mở `index.html` bằng Chrome hoặc Edge. Nếu có thư mục `local/`, khung trang giáo trình hiện thêm toàn văn và ảnh chụp. Thư mục này không có trên GitHub vì giáo trình có bản quyền; tạo lại bằng `tools/chuyen_md.py`.

## Cấu trúc

```
index.html               nạp dữ liệu từng chương (khối DỮ LIỆU)
data/khoa-hoc.js         danh sách 7 chương (co: true = đã có trên web)
data/cN/tra-cuu.js       mỗi trang có gì + chủ đề → trang
data/cN/video-*.js       lời giảng và slide
data/cN/am-thanh.js      thời lượng giọng đọc (máy tự sinh)
data/cN/trac-nghiem.js   câu hỏi (đáp án đúng đặt đầu, web tự xáo)
data/cN/tu-luan.js       đề, thang điểm, bài mẫu
data/cN/giai.js          video giải, mỗi ý một video
data/cN/thu-tra-cuu.json câu hỏi thử để kiểm tra ô tra cứu
audio/cN/                giọng đọc mp3
tools/chuyen_md.py       .md → .tex + dữ liệu local/
tools/tao_giong.py       thu giọng (edge-tts)
tools/ocr.ps1, doi-chieu-ocr.py   đối chiếu bản chép với ảnh bằng OCR của Windows
tools/kiem-tra.mjs       kiểm tra dữ liệu
tools/kiem-tra-web.mjs   kiểm tra web bằng Chrome, máy tính và điện thoại
```

Sửa CSS, JS hoặc dữ liệu xong thì tăng số `?v=` trong `index.html` để trình duyệt tải bản mới.

Nội dung bám theo *Giáo trình Chủ nghĩa xã hội khoa học* (Bộ Giáo dục và Đào tạo, Nxb. Chính trị quốc gia Sự thật). Web chỉ trích ngắn và chỉ số trang, dùng cho học tập cá nhân.
