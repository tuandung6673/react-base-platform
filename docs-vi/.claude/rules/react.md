---
paths:
  - 'src/**/*.tsx'
  - 'src/**/hooks/**/*.ts'
  - 'tests/**/*.tsx'
---

# Quy tắc React

## Mục đích

Viết React đúng và đảm bảo khả năng truy cập trong codebase này.

## Phạm vi

Component, page, hook React và helper test dạng TSX. Các giới hạn xuyên suốt (không UI→API, router declarative) cũng có trong [architecture.md](architecture.md) và không phụ thuộc vào việc file này được nạp.

## Quy tắc bắt buộc

- Tuân theo Rules of Hooks; giữ render thuần khiết (không side effect, không sửa trực tiếp props/state).
- Khai báo đầy đủ mảng dependency; không tắt lint `react-hooks`.
- Chỉ dùng effect để đồng bộ với hệ thống bên ngoài, và luôn dọn dẹp (subscription, timer, request).
- Không lưu giá trị dẫn xuất vào state; tính chúng trong lúc render.
- Dùng `key` ổn định, duy nhất (không dùng chỉ số mảng cho danh sách có thể thay đổi); giữ input ở dạng controlled.
- Tránh `useMemo`/`useCallback`/`memo` khi chưa chứng minh được nhu cầu.
- Component trình bày nhận dữ liệu và callback qua props; hook của page/feature điều phối nghiệp vụ và lời gọi API.
- Cung cấp trạng thái loading, lỗi và rỗng, cùng khả năng truy cập bằng bàn phím/trình đọc màn hình (label, role, focus).
- Định tuyến dùng React Router Declarative Mode (`BrowserRouter`, `Routes`, `Route`, `Outlet`). MUST NOT đưa vào data router, loader hay action.
- Giữ các route page được nạp lazy (`React.lazy`) với `Suspense` và `PageLoader` như hiện tại.

## Checklist kiểm chứng

- [ ] Không có cảnh báo lint về quy tắc hook hay exhaustive-deps.
- [ ] Component dưới `components/` không import API, query hook hay store.
- [ ] Đã xử lý trạng thái loading/lỗi/rỗng.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §9
- [src/features/users/pages/UsersPage.tsx](../../src/features/users/pages/UsersPage.tsx)
