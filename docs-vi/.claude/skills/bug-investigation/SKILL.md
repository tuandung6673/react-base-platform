---
name: bug-investigation
description: 'Điều tra hành vi bất thường, hồi quy hoặc test thất bại: tái hiện, thu thập bằng chứng, tìm nguyên nhân gốc và đề xuất bản sửa tối thiểu kèm test hồi quy. Chỉ đọc trừ khi được yêu cầu sửa rõ ràng. Không dùng cho feature mới hay review mã tổng quát.'
---

# bug-investigation

Cách gọi: `/bug-investigation <thực tế so với mong đợi, cách tái hiện, môi trường, log>` (template: `docs/ai/templates/bug-task.md`)

Đường dẫn tính từ gốc repository. Chế độ mặc định là **chỉ điều tra**; chỉ sửa mã khi việc sửa được cho phép rõ ràng.

## Mục tiêu

Xác định nguyên nhân gốc (không chỉ triệu chứng) kèm bằng chứng, và định nghĩa bản sửa đúng ở mức tối thiểu.

## Khi nào dùng

Dùng cho: hành vi sai, hồi quy, test thất bại, hành vi chập chờn.
KHÔNG dùng cho: năng lực mới (`/feature-development`), review diff (`/code-review`), chỉ bổ sung độ phủ (`/test-development`).

## Đầu vào

Hành vi thực tế và mong đợi, các bước tái hiện, môi trường, log (che token/secret), phạm vi. Chỉ hỏi về những khoảng trống gây tắc nghẽn.

## Ngữ cảnh bắt buộc

Mã nguồn và test liên quan, `git log`/`git diff` gần đây, và các rule áp dụng trong `.claude/rules/` (thường là `api-integration.md`, `state-management.md`, `security.md`, `testing.md`).

## Quy trình

Theo `docs/ai/workflows/bug-fixing.md`. Các điểm chính:

- Tái hiện bằng test sẵn có hoặc một test mới tối thiểu; nếu không tái hiện được, ghi "chưa tái hiện được".
- Liệt kê giả thuyết, kiểm tra từng giả thuyết bằng bằng chứng; phân biệt triệu chứng với nguyên nhân gốc.
- Giữ nguyên hợp đồng, cơ chế huỷ request và ranh giới session; không bao giờ che lỗi hay làm yếu test.

## Cổng phê duyệt

Điều tra là chỉ đọc. Sửa lỗi cần được yêu cầu rõ ràng; ảnh hưởng tới hợp đồng, bảo mật hoặc kiến trúc cần phê duyệt trước. Không git add/commit/push.

## Đầu ra

Phát hiện (gắn nhãn bằng chứng), nguyên nhân gốc hoặc "chưa xác định", đề xuất sửa tối thiểu, kế hoạch test hồi quy; sau bản sửa được cho phép, nêu các lệnh đã chạy kèm kết quả thật và rủi ro còn lại (`docs/ai/templates/implementation-report.md`).

## Xử lý khi thất bại

Nếu chưa xác định được nguyên nhân, báo cáo những gì đã loại trừ và bằng chứng cần thu thập tiếp.
