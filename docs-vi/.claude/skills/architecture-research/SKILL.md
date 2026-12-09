---
name: architecture-research
description: So sánh thư viện, mẫu kiến trúc, phương án tích hợp hoặc quyết định kỹ thuật cho repository này và đề xuất một phương án. Phân tích chỉ đọc; dùng cho câu hỏi "nên dùng X hay Y", không dùng để hiện thực, sửa lỗi hay review diff.
---

# architecture-research

Cách gọi: `/architecture-research <vấn đề, ràng buộc, tiêu chí, các phương án ứng viên>`

Mọi đường dẫn bên dưới tính từ gốc repository (không phải từ thư mục của skill này).

## Mục tiêu

Đưa ra đề xuất dựa trên bằng chứng cho một quyết định kỹ thuật mà không thay đổi bất cứ thứ gì.

## Khi nào dùng

Dùng cho: so sánh thư viện/mẫu, phương án tích hợp, "cái này nên đặt ở đâu", đánh đổi khi migration.
KHÔNG dùng cho: hiện thực feature (`/feature-development`), điều tra lỗi (`/bug-investigation`), review diff (`/code-review`).

## Đầu vào

Vấn đề, ràng buộc, tiêu chí đánh giá, các phương án ứng viên. Chỉ hỏi lại nếu vấn đề chưa rõ; nếu không, nêu giả định và tiến hành.

## Ngữ cảnh bắt buộc (chỉ đọc phần liên quan)

`.claude/rules/architecture.md`, `docs/architecture.md`, `package.json` và phần hiện thực sẵn có đang giải quyết vấn đề đó.

## Quy trình

Theo `docs/ai/workflows/architecture-research.md`. Các điểm chính:

- Xác định giải pháp hiện có trước; phương án "không thay đổi" luôn là một lựa chọn.
- So sánh ít nhất hai phương án khả thi theo: tuân thủ ranh giới (sáu nguyên tắc, ma trận phụ thuộc), độ phức tạp, khả năng bảo trì, hiệu năng, bảo mật, kiểm thử, chi phí migration và dependency.
- Tách bạch sự thật đã kiểm chứng, giả định, điều chưa biết. Nguồn bên ngoài: ưu tiên tài liệu chính thức và trích dẫn URL, phiên bản, ngày; nếu không có hoặc không được phép, gắn nhãn chưa kiểm chứng.

## Cổng phê duyệt

Chỉ đọc. MUST NOT cài package hay sửa mã. Mọi việc áp dụng dependency, thay đổi kiến trúc, hợp đồng API hoặc auth đều cần con người phê duyệt rõ ràng; kết thúc bằng cổng quyết định.

## Đầu ra

Đề xuất, đánh đổi, phương án bị loại, tầng bị ảnh hưởng, rủi ro, kế hoạch kiểm chứng, phê duyệt cần có.

## Xử lý khi thất bại

Nếu bằng chứng không đủ, hãy nói rõ và liệt kê các sự kiện còn thiếu thay vì đưa ra đề xuất.
