---
name: code-review
description: Review git diff, pull request hoặc module về tính đúng đắn, vi phạm ranh giới kiến trúc, an toàn React/TypeScript, vấn đề API/state/session/bảo mật, khả năng truy cập và thiếu sót test. Chỉ đọc; báo cáo phát hiện theo mức ưu tiên và không bao giờ tự áp dụng bản sửa. Không dùng để hiện thực hay điều tra lỗi.
---

# code-review

Cách gọi: `/code-review <phạm vi: staged | unstaged | diff của nhánh | đường dẫn>` (harness có thể có sẵn một skill review tích hợp; skill của dự án này là bản dành riêng cho repository)

Đường dẫn tính từ gốc repository. Chỉ đọc: không sửa file hay áp dụng bản sửa.

## Mục tiêu

Báo cáo các phát hiện cụ thể, có bằng chứng, đối chiếu với rule của dự án.

## Khi nào dùng

Dùng cho: review diff, PR hoặc module.
KHÔNG dùng cho: sửa lỗi (`/bug-investigation`), xây dựng (`/feature-development`), viết test (`/test-development`).

## Đầu vào

Phạm vi (staged/unstaged/khoảng commit/đường dẫn). Mặc định: diff unstaged cộng staged. Chỉ hỏi lại nếu phạm vi vừa mơ hồ vừa lớn.

## Ngữ cảnh bắt buộc

`git status`, `git diff` (và `--staged`), toàn bộ nội dung file đã đổi khi cần, test tương ứng và các `.claude/rules/*.md` áp dụng (luôn gồm architecture, security).

## Quy trình

Theo `docs/ai/workflows/code-review.md`. Kiểm tra: tính đúng đắn; sáu nguyên tắc kiến trúc và ma trận phụ thuộc; React hook và tính thuần khiết khi render; an toàn TypeScript; API/state/session/bảo mật; khả năng truy cập và responsive; hiệu năng; thiếu sót test. Bỏ qua vấn đề phong cách đã được lint/Prettier cưỡng chế.

## Cổng phê duyệt

Việc đọc không cần phê duyệt. Không chạy formatter với `--write` hay linter với `--fix`.

## Đầu ra

Phát hiện được nhóm theo Critical / High / Medium / Low, mỗi mục có `file:line`, bằng chứng, tác động, gợi ý. Tách lỗi đã kiểm chứng khỏi câu hỏi và cải tiến tuỳ chọn. Nếu không có gì: ghi "không có phát hiện" và liệt kê các phần chưa được test.

## Xử lý khi thất bại

Không báo cáo phỏng đoán như lỗi; gắn nhãn mức độ không chắc chắn. Nêu rõ những gì chưa được review.
