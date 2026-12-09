# Workflow: Review mã

## Mục đích

Đưa ra các phát hiện có ưu tiên, có bằng chứng về một diff, PR hoặc module. Chỉ đọc. Được dùng bởi `/code-review`.

## Điều kiện bắt đầu

Một phạm vi: staged, unstaged, khoảng commit của nhánh, hoặc đường dẫn.

## Ngữ cảnh bắt buộc

`git status`, `git diff` (và `--staged`), toàn bộ file đã đổi khi cần, test tương ứng, [architecture](../../../.claude/rules/architecture.md), [security](../../../.claude/rules/security.md), cùng các rule chuyên biệt cho những đường dẫn bị chạm tới.

## Các giai đoạn

| #   | Giai đoạn        | Hành động                                                                                                                                                                                                                      | Bằng chứng mong đợi               |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| 1   | Phạm vi          | Xác nhận cái gì được review; ghi chú các thay đổi có sẵn không liên quan tới công việc.                                                                                                                                        | Phát biểu phạm vi                 |
| 2   | Diff             | Đọc diff và các file đã đổi; không sửa.                                                                                                                                                                                        | File đã review                    |
| 3   | Ngữ cảnh         | Đọc nơi gọi, type, test và rule cần thiết để đánh giá tính đúng đắn.                                                                                                                                                           | Danh sách ngữ cảnh                |
| 4   | Phân tích        | Kiểm tra tính đúng đắn; sáu nguyên tắc và ma trận phụ thuộc; hook và tính thuần khiết khi render; an toàn TS; API/state/session/bảo mật; khả năng truy cập và responsive; hiệu năng; thiếu sót test. Bỏ qua nhiễu lint/format. | Phát hiện ứng viên kèm bằng chứng |
| 5   | Mức nghiêm trọng | Critical: vi phạm bảo mật/dữ liệu/session hoặc hỏng build. High: khả năng cao là lỗi hoặc vi phạm ranh giới. Medium: khả năng bảo trì hoặc thiếu test cho đường rủi ro. Low: nhỏ/tuỳ chọn.                                     | Mức độ cho từng phát hiện         |
| 6   | Bằng chứng test  | Chạy các kiểm tra chỉ đọc an toàn nếu hữu ích (`npm run lint`, `typecheck`, `npm test`); không bao giờ `--fix`/`--write`.                                                                                                      | Lệnh và kết quả                   |
| 7   | Báo cáo          | Liệt kê phát hiện; tách lỗi đã kiểm chứng, câu hỏi, cải tiến tuỳ chọn; nêu các phần chưa được test.                                                                                                                            | Báo cáo                           |

## Cổng quyết định

Việc đọc không cần cổng nào. Áp dụng bản sửa cần một yêu cầu riêng, rõ ràng.

## Điều kiện kết thúc

Mọi phát hiện đều có `file:line`, bằng chứng, tác động, gợi ý. Nếu không có: "không có phát hiện" cùng các phần chưa review/chưa test.

## Hướng xử lý thất bại

Không kiểm chứng được một nghi ngờ: liệt kê dưới mục Câu hỏi, không coi là lỗi. Diff lớn: nêu phần nào chưa được review. Sau khi nén ngữ cảnh: đọc lại workflow này và chạy lại `git diff`.

## Định dạng báo cáo

```markdown
## Review: <phạm vi>

Đã review: <file> | Chưa review: <khu vực> | Kiểm tra đã chạy: <lệnh → kết quả>

### Critical / High / Medium / Low

- [Mức độ] path:line — phát hiện. Bằng chứng: … Tác động: … Gợi ý: …

### Câu hỏi · Cải tiến tuỳ chọn · Phần chưa test
```
