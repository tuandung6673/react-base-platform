# Bàn giao – React Base Platform (Technical Asset)

Tóm tắt bàn giao cho team tiếp nhận repository. Trạng thái phản ánh mốc kiến trúc v1.0.

## 1. Sản phẩm bàn giao

| Hạng mục             | Vị trí                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Kiến trúc và quy ước | [architecture.md](architecture.md)                                                                                                      |
| Công cụ              | Script trong `package.json`, `eslint.config.js`, `.prettierrc.json`, `.editorconfig`, `.gitattributes`, `.husky/`, `.lintstagedrc.json` |
| Tầng App             | `src/app/` (providers, router và guard, layout, navigation, style)                                                                      |
| Tầng Core            | `src/core/` (auth store và session scope, env, HTTP client, lỗi)                                                                        |
| Tầng Shared          | `src/shared/ui/page-loader/`                                                                                                            |
| Feature mẫu          | `src/features/users/`, tài liệu tại [features/users.md](features/users.md)                                                              |
| Mock API             | `mocks/` (MSW worker trên trình duyệt cho development, Node server cho test)                                                            |
| Test                 | `*.test.ts(x)` đặt cạnh đối tượng, `tests/`, `vitest.config.ts`; xem [testing.md](testing.md)                                           |
| Onboarding           | [README.md](../README.md), [development-guide.md](development-guide.md)                                                                 |
| Demo                 | [demo-guide.md](demo-guide.md)                                                                                                          |

## 2. Cài đặt và kiểm tra

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run dev        # http://localhost:5173 → Mock Login → Users
```

Yêu cầu Node `^22.22.2`, `^24.15.0` hoặc `>=26` (khuyến nghị Node 24 LTS).

## 3. Các quyết định chính

| Quyết định                                               | Lý do                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------ |
| Modular Monolith, bốn tầng                               | Ranh giới rõ ràng mà không tốn chi phí của micro-frontend                |
| Public API của feature chỉ gồm route element             | App lắp ráp feature; không gì khác phụ thuộc vào phần nội bộ của feature |
| TanStack Query cho server state, Zustand chỉ cho session | Không trùng lặp dữ liệu server; mỗi loại state có một nơi sở hữu         |
| URL sở hữu state đã áp dụng của danh sách                | Back/Forward, reload và chia sẻ hoạt động mặc định                       |
| Query key và mutation theo session                       | Dữ liệu và thao tác ghi không bị rò giữa các phiên đăng nhập             |
| React Router declarative                                 | Lắp ráp đơn giản; chưa cần data router                                   |
| Không có wrapper chung hay framework CRUD                | Mới có một feature; chỉ tách khi có nơi dùng thật thứ hai                |
| Quản trị kiến trúc thủ công                              | Đánh đổi có chủ đích của v1.0; không dùng công cụ kiểm tra phụ thuộc     |
| MSW cho development và test                              | Cùng handler cho trình duyệt và Node; test fail khi gặp request lạ       |

## 4. Rủi ro và hạn chế đã biết

| Rủi ro / hạn chế                                                | Ảnh hưởng                                                                 | Hành động đề xuất                                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Chưa có xác thực thật (mock login, bị khóa ở production)        | Bản production không vào được các trang cần đăng nhập                     | Làm đăng nhập theo contract của backend thật                                   |
| Session chỉ nằm trong bộ nhớ                                    | Reload là bị đăng xuất                                                    | Thống nhất chiến lược lưu session/refresh với bộ phận bảo mật backend          |
| Kiểm tra ở frontend không phải là phân quyền                    | —                                                                         | Backend phải kiểm tra quyền cho mọi request                                    |
| `.env.production` đang dùng URL API placeholder                 | Build không ghi đè sẽ trỏ tới `api.example.com`                           | Đặt `VITE_API_BASE_URL` cho từng môi trường trước khi build                    |
| Chunk JS chính ~883 kB (~282 kB gzip), Vite cảnh báo kích thước | Lần tải đầu chậm hơn                                                      | Đo trên thiết bị thật; tách vendor chunk nếu cần                               |
| Chỉ test trong jsdom, chưa có báo cáo coverage                  | Lỗi layout, responsive và lỗi riêng của trình duyệt chưa được tự động hóa | Kiểm tra thủ công; cân nhắc E2E và coverage sau (cần duyệt cài dependency mới) |
| Mock không sinh ra 403 và 409 khi xóa                           | Thông báo đã có nhưng chưa được chạy thử                                  | Kiểm chứng với backend thật                                                    |
| Quy tắc kiến trúc không được công cụ kiểm tra                   | Vi phạm có thể lọt qua review                                             | Dùng checklist review; thêm lint ranh giới nếu team lớn lên                    |
| `dist/mockServiceWorker.js` được copy vào bản build             | Chỉ là file tĩnh, không bao giờ được đăng ký                              | Có thể loại khỏi bản deploy                                                    |

## 5. Việc còn lại khi tích hợp backend thật

- Thống nhất contract API (endpoint users, định dạng lỗi, endpoint xác thực) với team backend.
- Trang/luồng đăng nhập thật gọi backend, rồi gọi `setSession`; endpoint logout nếu cần.
- Chính sách refresh token và lưu session.
- CORS cho origin của frontend, HTTPS, SPA fallback trên host.
- Ánh xạ mã lỗi thật của backend (403, 409, 422) thành thông báo và kiểm chứng.

## 6. Nghiệm thu (bắt buộc) và việc tương lai (tùy chọn)

Bắt buộc cho lần bàn giao này:

- [x] Kiến trúc phân tầng có quy tắc được ghi lại và bằng chứng rà soát thủ công
- [x] Feature mẫu Users (CRUD, URL state, validate, an toàn session)
- [x] Test tự động pass; format, lint, typecheck và build pass
- [x] Đã kiểm chứng cài đặt sạch từ lockfile
- [x] Tài liệu README, kiến trúc, hướng dẫn phát triển, testing, Users, demo và bàn giao
- [ ] Kiểm tra thủ công layout và responsive trên trình duyệt (desktop, tablet, mobile) – người trình bày thực hiện

Việc tương lai, tùy chọn (chưa triển khai):

- Tích hợp backend thật và xác thực
- Pipeline CI chạy các bước kiểm tra trên
- Coverage provider và test E2E
- Lint tự động cho ranh giới phụ thuộc
- i18n, RBAC, mở rộng design system – chỉ khi có yêu cầu
- AI Asset (quy tắc, skill, workflow cho Claude) – deliverable riêng

## 7. Phân công phụ trách

| Hạng mục                 | Người phụ trách  |
| ------------------------ | ---------------- |
| Kiến trúc nền tảng, Core | _chưa phân công_ |
| Feature mẫu Users        | _chưa phân công_ |
| Tích hợp backend         | _chưa phân công_ |
