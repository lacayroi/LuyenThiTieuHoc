# Luyện Thi Tiểu Học

[![Deploy](https://github.com/lacayroi/LuyenThiTieuHoc/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/lacayroi/LuyenThiTieuHoc/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **English:** An offline-capable exam practice app for Vietnamese primary school students (grades 2–5), covering Math, Vietnamese, English and TIMO-style mock exams. Built with React, TypeScript, Vite and Electron.

Ứng dụng luyện thi cho học sinh tiểu học (lớp 2–5): đề Toán, Tiếng Việt và Tiếng Anh theo chương trình Bộ GD&ĐT (3 bộ sách), Toán TIMO song ngữ Anh–Việt, Toán tư duy Archimedes, kèm tài liệu ôn tập.

## Tính năng

- **Hôm nay**: chuỗi ngày học, XP và mục tiêu mỗi ngày, 4 nhiệm vụ hằng ngày, 12 huy hiệu, gợi ý bài tiếp theo theo bộ sách, **Sổ lỗi sai** (ôn lại đúng câu từng sai), **12 bạn đồng hành** mở khoá bằng sao, làm tiếp bài đang dở, **Góc phụ huynh** (XP 7 ngày, điểm mạnh/yếu theo chủ đề, trả lời câu hỏi của con).
- **Tư duy**: Thử thách tư duy mỗi ngày (5 câu đố sinh theo ngày, có **gợi ý từng bước**), Sudoku mini 4×4/6×6, Tìm đích số, **Đua tính nhanh** 60 giây, 4 bước giải toán.
- **Góc Tiếng Anh**: 160 từ theo 20 chủ đề lớp 2–5, thẻ từ lặp lại ngắt quãng (Leitner), Nghe & chọn hình, Ong đánh vần, **Luyện nói có chấm phát âm** (Web Speech API; Chrome/Edge/Safari iOS), mẫu câu mỗi ngày.
- **Khám phá – Em có biết?**: 24 thẻ "Vì sao?" (Tự nhiên, Khoa học, Vũ trụ, Việt Nam…), thí nghiệm nhỏ ở nhà, từ tiếng Anh và câu đố; Sổ câu hỏi "Vì sao?" để bố mẹ trả lời.
- **Kho đề thi** lọc theo lớp, môn, bộ sách, trạng thái làm bài; có tìm kiếm.
- **Tiếng Anh lớp 2–5**: 8 đề cuối kỳ I & II (nghe 🔊 bằng giọng đọc có sẵn của máy, từ vựng, ngữ pháp, đọc hiểu).
- **Luyện nhanh 10 câu** không giới hạn: Toán sinh số theo từng lớp, **Tiếng Việt** (chính tả, từ loại, từ trái nghĩa, thành ngữ), Tiếng Anh rút ngẫu nhiên từ ngân hàng đề.
- **Chấm ngay từng câu** (bật/tắt trong lúc làm bài) và **màn hình kết quả** hiện ngay khi nộp bài: điểm, số sao ⭐, lời động viên.
- **Màn làm bài gọn cho iPad**: bàn phím số ngay trên trang, nút đọc câu hỏi (khi máy có giọng đọc), mục Tuỳ chọn để bật/tắt chấm ngay, âm thanh, tính giờ, bản dịch.
- **Làm bài có đếm giờ**, đánh dấu câu, nộp bài, chấm điểm tự động, xem lời giải chi tiết, làm lại câu sai hoặc thi lại.
- **Thi mô phỏng TIMO Vòng Quốc gia 2026–2027** (khối 2–5):
  - đề chuẩn mô phỏng theo từng khối;
  - **đề ghép ngẫu nhiên** (25 câu, 5 phần × 5 câu, 4đ/câu) từ ngân hàng câu hỏi — cùng mã đề luôn ra cùng bộ câu, đề đã thi được lưu để thi lại;
  - mục đề các năm trước (đề TIMO sẵn có + liên kết tới trang tổng hợp đề công khai);
  - kiểm tra quy chế Phiếu trả lời (ghi số không đơn vị, Thứ/Tháng viết tiếng Anh đầy đủ, ...).
- **Tài liệu**: ma trận đề, hướng dẫn theo bộ sách, từ vựng TIMO, mẹo Archimedes.
- Tiến độ và kết quả lưu ngay trên máy (localStorage), không cần tài khoản hay máy chủ.

## Cài lên iPad / iPhone (và Android)

App được đưa lên mạng tự động bằng GitHub Pages mỗi khi đẩy code lên nhánh `main`:
**https://lacayroi.github.io/LuyenThiTieuHoc/**

Cài lên máy (chỉ cần làm 1 lần):

1. Mở địa chỉ trên bằng **Safari** (iPhone/iPad bắt buộc dùng Safari để cài).
2. Bấm nút **Chia sẻ** (ô vuông có mũi tên đi lên) → **Thêm vào MH chính** → **Thêm**.
3. Mở app từ biểu tượng *Luyện Thi* trên màn hình chính: app chạy toàn màn hình như app thật.

Lưu ý:
- Sau lần mở đầu tiên, toàn bộ đề và font chữ được lưu trên máy nên **học được cả khi không có mạng**.
- Khi có bản mới, app tự cập nhật ở lần mở sau (cần có mạng).
- Tiến độ và điểm được lưu riêng trên từng máy. Xoá biểu tượng app khỏi màn hình chính sẽ mất tiến độ.
- Câu nghe Tiếng Anh dùng giọng đọc của máy; nếu không nghe thấy, kiểm tra nút gạt im lặng / âm lượng.
- Android: mở bằng Chrome → menu ⋮ → **Cài đặt ứng dụng** (hoặc *Thêm vào màn hình chính*).

Lần đầu bật GitHub Pages: vào repo trên GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**, rồi chạy lại workflow *Deploy web app (GitHub Pages)* trong tab **Actions**.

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

> Ghi chú: font chữ được đóng gói sẵn trong app (không cần mạng). Windows có thể hiện cảnh báo SmartScreen vì file chưa được ký số — chọn *More info → Run anyway*.

## Cấu trúc

```
src/App.tsx                    màn hình chính, bộ lọc, danh sách đề
src/components/MockExamHub.tsx khối thi mô phỏng TIMO (nhiều đề, đề ghép, đề các năm trước)
src/components/ExamRunner.tsx  làm bài, chấm điểm, lời giải
src/art/                       nhân vật và biểu tượng vẽ bằng SVG
src/data/exams/*.ts            ngân hàng đề
src/data/examRegistry.ts       gom đề, hàm chấm đáp án, kiểm tra quy chế
src/data/mockExamBuilder.ts    sinh đề ghép ngẫu nhiên theo mã đề
src/data/quickPracticeBuilder.ts sinh đề Luyện nhanh (Toán, Tiếng Anh)
src/components/Celebration.tsx màn hình kết quả sau khi nộp bài
electron/main.cjs              vỏ Electron cho bản Windows
src/pwa.ts, vite.config.ts     cấu hình app cài được + chạy offline (PWA)
public/icons/                  biểu tượng app
.github/workflows/             build .exe và đưa web lên GitHub Pages
```

## Đóng góp

Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

Mã nguồn phát hành theo [giấy phép MIT](LICENSE). Tên TIMO và các đề gốc của kỳ thi thuộc về Ban tổ chức TIMO; nội dung ở các trang được liên kết thuộc về chủ sở hữu tương ứng. Đây là dự án độc lập, không liên kết với các đơn vị này.
