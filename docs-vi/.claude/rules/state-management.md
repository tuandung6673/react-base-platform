---
paths:
  - 'src/core/auth/**'
  - 'src/app/providers/**'
  - 'src/features/*/hooks/**'
  - 'src/features/*/pages/**'
  - 'src/features/*/schemas/**'
  - 'src/features/*/query-keys.ts'
  - 'src/features/*/components/*Form*.tsx'
---

# Quy tắc quản lý state

## Mục đích

Mỗi loại state có một chủ sở hữu duy nhất.

## Phạm vi

Auth store, providers, hook/page/schema/query key của feature và các component form.

## Quy tắc bắt buộc

| State                                 | Chủ sở hữu                    |
| ------------------------------------- | ----------------------------- |
| State UI cục bộ                       | React `useState`/`useReducer` |
| State client dùng chung (auth)        | Zustand                       |
| State từ server                       | TanStack Query                |
| State của form                        | React Hook Form               |
| Lọc/sắp xếp/phân trang có thể chia sẻ | Tham số tìm kiếm trên URL     |

- MUST NOT sao chép dữ liệu server vào Zustand.
- Giữ query key theo phạm vi session (`['users', sessionId, …]`, không bao giờ dùng token); giữ nguyên việc huỷ query, xoá cache khi đổi session và invalidate cache sau mutation.
- Mutation ghi nhận `sessionId` tại thời điểm người dùng thao tác và gọi `assertActiveSession` trước khi gọi API; cập nhật cache và thông báo chỉ chạy nếu session đó vẫn còn hiệu lực. MUST NOT bỏ cơ chế này. Không thêm optimistic update khi chưa chứng minh được nhu cầu và được phê duyệt.
- State trên URL: phân tích và kiểm tra tham số, debounce ô tìm kiếm, reset về trang 1 khi đổi bộ lọc, và chỉ giới hạn số trang dựa trên dữ liệu mới, đáng tin cậy.
- Form: React Hook Form là state form duy nhất; kiểm tra hợp lệ bằng Zod; `Form.Item` của Ant chỉ để trình bày.

## Checklist kiểm chứng

- [ ] Không có dữ liệu server bị nhân bản trong store hoặc state cục bộ.
- [ ] Query key mới có `sessionId`; mutation mới được bảo vệ theo session.
- [ ] Đổi bộ lọc thì reset trang; giá trị form chỉ nằm trong RHF.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §10–§11
- [src/features/users/query-keys.ts](../../src/features/users/query-keys.ts), [src/features/users/hooks/useDeleteUser.ts](../../src/features/users/hooks/useDeleteUser.ts)
