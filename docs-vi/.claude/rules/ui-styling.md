---
paths:
  - 'src/**/*.tsx'
  - 'src/**/*.scss'
---

# Quy tắc UI và styling

## Mục đích

UI nhất quán với Ant Design + SCSS.

## Phạm vi

Toàn bộ TSX và SCSS dưới `src/`.

## Quy tắc bắt buộc

- Dùng trực tiếp component Ant Design; MUST NOT thêm thư viện bọc đại trà hoặc component bọc không bổ sung hành vi.
- MUST NOT đưa vào Tailwind hay bất kỳ thư viện UI/styling mới nào.
- Style của component đặt trong `ComponentName.module.scss` cạnh component; `app/styles/global.scss` chỉ dành cho nhu cầu thực sự toàn cục.
- Dùng theme token Ant hiện có (`src/app/providers/antd-theme.ts`); không hard-code giá trị mà token đã cung cấp.
- Layout MUST responsive và truy cập được bằng bàn phím; cung cấp trạng thái loading, lỗi và rỗng.
- UI tái sử dụng MUST NOT gọi API nghiệp vụ.
- Tuân theo các mẫu hiện có trong `features/users/components` và `app/layouts`.

## Checklist kiểm chứng

- [ ] Không thêm dependency styling/UI mới.
- [ ] Style có phạm vi module, trừ khi thực sự toàn cục.
- [ ] Đã kiểm chứng bàn phím và các trạng thái rỗng/lỗi/loading.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §12–§13
- [src/app/providers/antd-theme.ts](../../src/app/providers/antd-theme.ts)
