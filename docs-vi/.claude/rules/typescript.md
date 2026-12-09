---
paths:
  - '**/*.{ts,tsx}'
  - 'tsconfig*.json'
---

# Quy tắc TypeScript

## Mục đích

Giữ cho hệ thống kiểu strict phát huy hiệu quả.

## Phạm vi

Toàn bộ mã nguồn TypeScript, gồm test, mock, file cấu hình và các file tsconfig.

## Quy tắc bắt buộc

- Tôn trọng `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals/Parameters` (xem `tsconfig.app.json`). Không nới lỏng tuỳ chọn compiler khi chưa được phê duyệt.
- MUST NOT dùng `any` tường minh (lỗi lint); dùng `unknown` và thu hẹp kiểu cho dữ liệu bên ngoài.
- Dùng `import type` cho import chỉ lấy kiểu (lỗi lint). Không dùng `enum`/namespace (chỉ cú pháp có thể xoá được).
- MUST NOT dùng type assertion không an toàn (`as`) hoặc non-null assertion (`!`) để né lỗi; thay vào đó hãy thu hẹp kiểu hoặc xử lý `undefined`.
- MUST NOT thêm `@ts-ignore`, `@ts-expect-error` hoặc `eslint-disable` để dập lỗi khi chưa được phê duyệt và không có lý do.
- Khai báo kiểu cho hợp đồng request/response của API; xử lý giá trị tuỳ chọn và giá trị truy cập qua chỉ số.
- Dùng Zod để kiểm tra dữ liệu bên ngoài lúc runtime (env, form, payload) khi phù hợp; suy kiểu từ schema khi điều đó tránh được trùng lặp.
- Tránh trừu tượng hoá tổng quát khi chưa có nhu cầu cụ thể.

## Checklist kiểm chứng

- [ ] `npm run typecheck` và `npm run lint` pass.
- [ ] Không có `any`, `!`, lệnh tắt lỗi mới hoặc `as` chưa được review.

## Tham chiếu

- [tsconfig.app.json](../../tsconfig.app.json), [eslint.config.js](../../eslint.config.js)
- [docs/architecture.md](../../docs/architecture.md) §12
