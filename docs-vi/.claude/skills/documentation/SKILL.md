---
name: documentation
description: Tạo hoặc cập nhật tài liệu dự án như đặc tả feature, hướng dẫn, tài liệu onboarding hoặc bàn giao sao cho khớp với mã nguồn và cấu hình thực tế. Mặc định chỉ sửa tài liệu; không dùng cho thay đổi mã, review hay nghiên cứu.
---

# documentation

Cách gọi: `/documentation <tài liệu cần tạo/cập nhật và điều gì đã thay đổi>`

Đường dẫn tính từ gốc repository. Phạm vi mặc định chỉ là các file tài liệu.

## Mục tiêu

Giữ tài liệu chính xác, ngắn gọn và nhất quán với nguồn sự thật.

## Khi nào dùng

Dùng cho: tài liệu mới hoặc cập nhật, đặc tả feature, onboarding, bàn giao.
KHÔNG dùng cho: thay đổi mã (`/feature-development`), nghiên cứu (`/architecture-research`).

## Đầu vào

Tài liệu đích, điều gì đã thay đổi, đối tượng đọc. Chỉ hỏi về những khoảng trống gây tắc nghẽn.

## Ngữ cảnh bắt buộc

`docs/ai/document-standards.md`, tài liệu đích hiện có, và mã nguồn/cấu hình mà tài liệu mô tả (`package.json`, các file `src/` liên quan). Các `docs/*.md` hiện có viết bằng tiếng Việt; giữ nguyên ngôn ngữ đó. Tài sản AI dưới `.claude/` và `docs/ai/` viết bằng tiếng Anh.

## Quy trình

1. Đọc mã nguồn/cấu hình trước; coi mã là sự thật hiện tại và rule là quy định. Báo cáo mâu thuẫn giữa tài liệu và mã thay vì âm thầm viết lại bên nào.
2. Gắn nhãn trạng thái rõ ràng: đã hiện thực, đã lên kế hoạch, mock, chưa kiểm chứng.
3. Chỉ sửa các mục bị ảnh hưởng; cẩn thận loại bỏ phần trùng lặp lỗi thời; giữ thuật ngữ chuẩn.
4. Kiểm chứng mọi link tương đối và mọi lệnh đối chiếu với `package.json`.
5. Không bao giờ đưa vào secret, token hay dữ liệu khách hàng thật.

## Cổng phê duyệt

Thay đổi rule về bảo mật, git hoặc permission cần maintainer phê duyệt rõ ràng. Không git add/commit/push.

## Đầu ra

Tài liệu đã thay đổi, bằng chứng đã kiểm tra (link, lệnh), khoảng trống còn lại; với thay đổi lớn dùng `docs/ai/templates/implementation-report.md`.

## Xử lý khi thất bại

Nếu một sự kiện không kiểm chứng được, ghi là chưa kiểm chứng hoặc bỏ đi; không bịa đặt.
