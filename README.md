# Luyện Thi Tiểu Học

Ứng dụng luyện thi cho học sinh tiểu học (lớp 2–5): đề Toán và Tiếng Việt theo chương trình Bộ GD&ĐT (3 bộ sách), Toán TIMO song ngữ Anh–Việt, Toán tư duy Archimedes, kèm tài liệu ôn tập.

## Tính năng

- **Kho đề thi** lọc theo lớp, môn, bộ sách, trạng thái làm bài; có tìm kiếm.
- **Làm bài có đếm giờ**, đánh dấu câu, nộp bài, chấm điểm tự động, xem lời giải chi tiết, làm lại câu sai hoặc thi lại.
- **Thi mô phỏng TIMO Vòng Quốc gia 2026–2027** (khối 2–5):
  - đề chuẩn mô phỏng theo từng khối;
  - **đề ghép ngẫu nhiên** (25 câu, 5 phần × 5 câu, 4đ/câu) từ ngân hàng câu hỏi — cùng mã đề luôn ra cùng bộ câu, đề đã thi được lưu để thi lại;
  - mục đề các năm trước (đề TIMO sẵn có + liên kết tới trang tổng hợp đề công khai);
  - kiểm tra quy chế Phiếu trả lời (ghi số không đơn vị, Thứ/Tháng viết tiếng Anh đầy đủ, ...).
- **Tài liệu**: ma trận đề, hướng dẫn theo bộ sách, từ vựng TIMO, mẹo Archimedes.
- Tiến độ và kết quả lưu ngay trên máy (localStorage), không cần tài khoản hay máy chủ.

## Chạy khi phát triển

Yêu cầu Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # kiểm tra kiểu + build ra dist/
```

## Đóng gói thành file .exe cho Windows

Dùng Electron + electron-builder. Có hai cách:

### Cách 1: build trên máy Windows

```powershell
git clone https://github.com/lacayroi/LuyenThiTieuHoc.git
cd LuyenThiTieuHoc
npm install
npm run dist:win          # file chạy ngay, không cần cài: release\LuyenThiTieuHoc-1.0.0-x64.exe
npm run dist:win:setup    # (tuỳ chọn) bộ cài: release\LuyenThiTieuHoc-Setup-1.0.0.exe
```

Lần đầu `npm install` sẽ tải Electron (~100 MB). Kết quả nằm trong thư mục `release/`.
Nếu electron-builder báo lỗi liên quan symbolic link, hãy mở PowerShell bằng quyền Administrator hoặc bật Developer Mode của Windows rồi chạy lại.

### Cách 2: để GitHub build giúp

Vào tab **Actions** → **Build Windows exe** → **Run workflow**. Khi xong, tải file `.exe` ở mục *Artifacts*. Workflow cũng tự chạy khi đẩy tag dạng `v1.0.0`.

Chạy thử bản desktop không đóng gói: `npm run electron:dev`.

> Ghi chú: font chữ lấy từ Google Fonts nên máy cần có mạng để hiển thị đúng font; không có mạng app vẫn chạy với font hệ thống. Windows có thể hiện cảnh báo SmartScreen vì file chưa được ký số — chọn *More info → Run anyway*.

## Cấu trúc

```
src/App.tsx                    màn hình chính, bộ lọc, danh sách đề
src/components/MockExamHub.tsx khối thi mô phỏng TIMO (nhiều đề, đề ghép, đề các năm trước)
src/components/ExamRunner.tsx  làm bài, chấm điểm, lời giải
src/data/exams/*.ts            ngân hàng đề
src/data/examRegistry.ts       gom đề, hàm chấm đáp án, kiểm tra quy chế
src/data/mockExamBuilder.ts    sinh đề ghép ngẫu nhiên theo mã đề
electron/main.cjs              vỏ Electron cho bản Windows
.github/workflows/             build .exe trên GitHub Actions
```
