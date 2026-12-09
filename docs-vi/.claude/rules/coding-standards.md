# Tiêu chuẩn viết mã

## Mục đích

Mã nhất quán, tối giản, dễ review. Được nạp cho mọi công việc.

## Phạm vi

Toàn cục. Không có frontmatter `paths`.

## Quy tắc bắt buộc

- Tuân theo ESLint (`eslint.config.js`), Prettier (`.prettierrc.json`) và `.editorconfig` hiện có. MUST NOT gây xáo trộn định dạng trên diện rộng.
- Đặt tên cho mã mới: PascalCase cho component/type và file của chúng; camelCase cho biến/hàm; hook dạng `useX` (`useX.ts`); module khác dạng `kebab-case.ts` (ví dụ `query-keys.ts`, `users.api.ts`); thư mục `kebab-case`; `ComponentName.module.scss` cho style của component; `UPPER_SNAKE_CASE` cho hằng số toàn cục. Không đổi tên file hiện có chỉ để áp đặt các quy ước này.
- Import: giữa các tầng dùng `@/…`; bên trong một feature dùng đường dẫn tương đối. Dùng `import type` cho import chỉ lấy kiểu.
- Export tường minh và chỉ những gì bên sử dụng cần. API công khai của feature vẫn là `index.ts`; không có file barrel nào khác.
- Ưu tiên `const`; chỉ dùng `===`/`!==`.
- Giữ module tập trung; không có mã không dùng, export chết hay trừu tượng hoá không cần thiết.
- MUST NOT trộn các refactor không liên quan vào một thay đổi.
- `console.log` là cảnh báo lint; chỉ cho phép `warn`/`error`.

## Checklist kiểm chứng

- [ ] `npm run lint` và `npm run format:check` sạch đối với các file đã chạm tới.
- [ ] Diff chỉ chứa các thay đổi được yêu cầu.
- [ ] Tên mới tuân theo các quy ước ở trên.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §8, §12
- [eslint.config.js](../../eslint.config.js), [.prettierrc.json](../../.prettierrc.json)
