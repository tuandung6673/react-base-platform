---
name: feature-development
description: Lập kế hoạch và, chỉ khi việc sửa mã được cho phép rõ ràng, hiện thực một feature mới hoặc phần mở rộng đáng kể theo kiến trúc phân tầng chia theo feature. Dùng cho module, page, luồng CRUD mới hoặc phần mở rộng; không dùng cho sửa lỗi, review hay nghiên cứu thuần tuý.
---

# feature-development

Cách gọi: `/feature-development <công việc; tốt nhất điền theo docs/ai/templates/feature-task.md>`

Đường dẫn tính từ gốc repository. Chế độ mặc định là **chỉ lập kế hoạch**; chỉ hiện thực nếu yêu cầu cho phép sửa mã một cách rõ ràng.

## Mục tiêu

Giao phần hiện thực nhỏ nhất đáp ứng tiêu chí nghiệm thu, đồng thời giữ nguyên kiến trúc, quyền sở hữu state và an toàn session.

## Khi nào dùng

Dùng cho: feature mới, page/luồng mới, mở rộng đáng kể một feature.
KHÔNG dùng cho: lỗi (`/bug-investigation`), review diff (`/code-review`), so sánh công cụ/thư viện (`/architecture-research`), chỉ viết test (`/test-development`).

## Đầu vào

Yêu cầu, phạm vi và ngoài phạm vi, tiêu chí nghiệm thu, hợp đồng API, quyền hạn, kỳ vọng về UI. Thiếu hợp đồng backend hoặc tiêu chí nghiệm thu khiến không thiết kế được: hỏi lại. Không bao giờ trình bày hợp đồng tự nghĩ ra như sự thật; gắn nhãn mọi đề xuất là "minh hoạ / cần xác nhận".

## Ngữ cảnh bắt buộc

Luôn đọc: `.claude/rules/architecture.md`, `.claude/rules/security.md`, `docs/architecture.md`. Sau đó, tuỳ công việc: `.claude/rules/{react,typescript,api-integration,state-management,ui-styling,testing}.md`, `docs/development-guide.md`, `docs/testing.md`, và một feature tương tự hiện có dưới `src/features/` (feature Users là bản hiện thực tham khảo, không phải yêu cầu bắt buộc).

## Quy trình

Theo `docs/ai/workflows/feature-development.md` (ánh xạ tiêu chí nghiệm thu, phân chia theo tầng, hợp đồng API, kế hoạch state/UI, thứ tự hiện thực, test, bàn giao).

## Cổng phê duyệt

Dừng lại và hỏi trước khi: thay đổi kiến trúc, thêm dependency, thay đổi hợp đồng API hoặc auth/bảo mật, phối hợp liên feature (dùng ghép nối tại App hoặc một năng lực Shared sẵn có thay vì import giữa các feature), thao tác phá huỷ hoặc tác động ra bên ngoài. Không git add/commit/push.

## Kiểm tra chất lượng

Tiêu chí nghiệm thu được ánh xạ tới test; có trạng thái loading/lỗi/rỗng/thành công; huỷ request và an toàn session; `npm run lint`, `npm run typecheck`, `npm test` được chạy và báo cáo kèm kết quả thật.

## Đầu ra

Kế hoạch (chế độ chỉ lập kế hoạch) hoặc báo cáo hiện thực theo `docs/ai/templates/implementation-report.md`.

## Xử lý khi thất bại

Nếu một kiểm tra thất bại, dùng bằng chứng để tách lỗi có sẵn khỏi lỗi mới; không bao giờ bỏ qua hay làm yếu test.
