# Đóng góp cho dự án

Cảm ơn bạn đã quan tâm! Mọi đóng góp đều được chào đón: sửa lỗi, sửa đáp án, thêm đề mới, cải thiện giao diện.

## Báo lỗi hoặc đề xuất

Mở một [issue](https://github.com/lacayroi/LuyenThiTieuHoc/issues). Nếu là lỗi đề bài hay đáp án, ghi rõ tên đề, số câu và đáp án bạn cho là đúng.

## Gửi code

1. Fork repo và tạo nhánh mới từ `main`.
2. Cài đặt và chạy thử (cần Node.js 20+):
   ```bash
   npm install
   npm run dev
   ```
3. Chạy `npm run build` để kiểm tra kiểu và build trước khi gửi.
4. Mở pull request, mô tả ngắn gọn thay đổi và lý do.

## Thêm đề thi

- Đề nằm trong `src/data/exams/`, được gom tại `src/data/examRegistry.ts`; kiểu dữ liệu ở `src/types/exam.ts`.
- Chỉ gửi nội dung bạn tự soạn hoặc được phép chia sẻ. Không sao chép đề có bản quyền.
- Kiểm tra lại đáp án và lời giải.

## Quyền riêng tư

Không đưa thông tin cá nhân của học sinh, phụ huynh hay giáo viên vào issue, code hoặc dữ liệu đề.
