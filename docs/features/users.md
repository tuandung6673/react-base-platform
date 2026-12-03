# Feature Users

## 1. Tổng quan

Feature Users là module nghiệp vụ mẫu của React Base Platform. Nó minh họa kiến trúc Modular Monolith, quy tắc về tầng và phụ thuộc, và các quy ước mà feature mới cần tuân theo.

Trạng thái: đã triển khai với mock API cho development (MSW) và được bao phủ bởi unit test, component test và test tích hợp tự động trong jsdom. Chưa tích hợp với backend thật. Kiểm tra thủ công trên trình duyệt thật (layout, responsive) vẫn còn chờ (xem mục 13).

Để xây dựng feature mới theo mẫu này, xem [development-guide.md](../development-guide.md#thêm-một-feature-mới).

## 2. Phạm vi chức năng

- Danh sách user với phân trang và sắp xếp phía server
- Tìm kiếm theo tên hoặc email (có debounce)
- Lọc theo trạng thái
- State của danh sách lưu trên URL
- Tạo, sửa và xóa
- Validate form
- Trạng thái loading, rỗng và lỗi; làm mới thủ công
- Thông báo thành công và lỗi
- Bảo vệ route yêu cầu đăng nhập

Phân quyền theo vai trò, quản lý mật khẩu, thao tác hàng loạt, trang chi tiết user và import/export nằm ngoài phạm vi hiện tại.

## 3. Mô hình domain

| Trường    | Kiểu                 |
| --------- | -------------------- |
| id        | string               |
| name      | string               |
| email     | string               |
| role      | admin hoặc user      |
| status    | active hoặc inactive |
| createdAt | string (ISO 8601)    |
| updatedAt | string (ISO 8601)    |

Định danh và mốc thời gian do backend quản lý.

Validate (`schemas/user.schema.ts`, dùng chung cho form và backend mock):

- name: cắt khoảng trắng, 2–100 ký tự
- email: cắt khoảng trắng, bắt buộc, đúng định dạng, tối đa 254 ký tự; duy nhất (backend đảm bảo)
- role, status: một trong các giá trị cho phép

## 4. Contract API

Base URL: `VITE_API_BASE_URL` (đã bao gồm `/api`).

| Method | Endpoint   | Thành công | Hàm của feature |
| ------ | ---------- | ---------- | --------------- |
| GET    | /users     | 200        | getUsers        |
| GET    | /users/:id | 200        | getUserById     |
| POST   | /users     | 201        | createUser      |
| PUT    | /users/:id | 200        | updateUser      |
| DELETE | /users/:id | 204        | deleteUser      |

`getUserById` thuộc contract nhưng UI chưa dùng.

Tham số danh sách:

- page: số nguyên dương, mặc định 1
- pageSize: 10, 20 hoặc 50, mặc định 10
- search: tùy chọn, khớp không phân biệt hoa thường theo tên hoặc email
- status: tùy chọn, active hoặc inactive
- sortBy: name, email, createdAt hoặc updatedAt, mặc định createdAt
- sortOrder: asc hoặc desc, mặc định desc

Response danh sách gồm `items`, `total`, `page` và `pageSize`. `total` là số bản ghi khớp điều kiện trước khi phân trang.

Request tạo và sửa chứa đúng `name`, `email`, `role` và `status`. PUT luôn gửi đủ cả bốn trường.

Mã lỗi: 400, 401, 403, 404, 409 (email trùng), 422 và 5xx. Core chuẩn hóa lỗi thành `AppError`; feature chỉ đọc `status` và `kind` rồi hiển thị thông báo an toàn, không bao giờ hiển thị payload thô từ backend.

## 5. Cấu trúc feature

```text
features/users/
├── api/users.api.ts          Endpoint nghiệp vụ dùng HTTP client của Core
├── components/
│   ├── UsersFilter.tsx       Ô tìm kiếm, chọn status, reset
│   ├── UsersTable.tsx        Bảng controlled, phân trang, sắp xếp, thao tác trên dòng
│   ├── UserForm.tsx          Form React Hook Form + Zod
│   └── UserFormModal.tsx     Modal cho tạo và sửa
├── hooks/
│   ├── useUsers.ts           Query danh sách
│   ├── useUsersSearchParams.ts  Parse và cập nhật URL state
│   ├── useCreateUser.ts
│   ├── useUpdateUser.ts
│   └── useDeleteUser.ts
├── pages/UsersPage.tsx       Điều phối (+ UsersPage.module.scss)
├── schemas/user.schema.ts    Validate form và payload
├── types.ts                  Type và hằng số domain
├── query-keys.ts             Query key theo session
├── routes.tsx                Khai báo route tải lazy
└── index.ts                  Public API: chỉ usersRoutes
```

## 6. Trách nhiệm của component

- **UsersPage** điều phối URL state, tải dữ liệu, mutation, dialog, thông báo và đồng bộ phân trang. Đây là nơi duy nhất dùng hook nghiệp vụ.
- **UsersFilter, UsersTable, UserForm, UserFormModal** nhận dữ liệu và callback qua props. Chúng không import hàm API, hook query/mutation hay auth store.
- **UserForm**: React Hook Form sở hữu state của form; `zodResolver(userSchema)` đảm nhận validate. `Form`/`Form.Item` của Ant Design (với `component={false}`) chỉ lo bố cục, nhãn và hiển thị lỗi. Giá trị submit là output đã parse (đã cắt khoảng trắng) của schema.
- **UserFormModal** tạo form mới mỗi lần mở (kể cả mở lại cùng một user) và không thể đóng khi đang validate hoặc đang lưu.

## 7. Quản lý state

| State                                        | Nơi sở hữu                    |
| -------------------------------------------- | ----------------------------- |
| Danh sách user (dữ liệu server, cache)       | TanStack Query                |
| Search, status, sort, trang, size đã áp dụng | URL search parameters         |
| Text search nháp, modal, user đang chọn      | State cục bộ của React        |
| Giá trị form và validate                     | React Hook Form + Zod         |
| Xác thực và định danh session                | Auth store của Core (Zustand) |

Không dùng global store riêng cho feature.

## 8. URL state

`useUsersSearchParams` parse URL bằng Zod. Giá trị không hợp lệ được thay bằng mặc định khi gọi API (URL không bị ghi lại ngay).

- Đổi search, status, page size và sort sẽ đưa `page` về 1; đổi trang thì giữ các tham số khác.
- Search được áp dụng sau khi ngừng gõ 300 ms và dùng history `replace`; các thay đổi khác push history entry, nên Back/Forward khôi phục được.
- Ô search đi theo giá trị trên URL khi Back/Forward và khi reset.
- Reset xóa toàn bộ tham số.

**Đồng bộ phân trang**: sau một response đã ổn định, thành công, không phải placeholder, cho đúng tham số và session hiện tại, nếu `page` lớn hơn `max(1, ceil(total / pageSize))` thì trang được thay bằng trang cuối. Các tham số khác được giữ nguyên. Cơ chế này xử lý trường hợp xóa bản ghi cuối cùng của trang cuối và URL vượt quá phạm vi.

## 9. Mutation

- **Tạo / Sửa**: submit từ `UserFormModal`. Thành công thì modal đóng và hiện thông báo; thất bại thì modal giữ nguyên giá trị đã nhập và hiển thị lỗi cấp form (409 → "Email already exists.").
- **Xóa**: thao tác trên dòng mở `modal.confirm` của Ant Design có ghi tên user. Cancel thì không gửi gì. Với 204, dialog đóng và hiện thông báo. 403, 409, 5xx và lỗi mạng giữ dialog mở để người dùng chủ động thử lại; lỗi mạng/timeout báo rằng chưa rõ kết quả. 404 đóng dialog và làm mới danh sách.
- Mutation thành công (và xóa trả 404) invalidate các query danh sách users của session đã khởi tạo thao tác. Nếu refetch danh sách thất bại sau một mutation thành công thì kết quả vẫn được tính là thành công.
- Submit trùng bị chặn bằng guard đồng bộ; các thao tác xung đột (tạo, sửa, xóa) bị khóa khi đang có modal, dialog hoặc mutation, và khi danh sách đang tải, đang hiển thị placeholder hoặc bị lỗi.
- Mutation không bao giờ tự retry. Không có optimistic update.

## 10. An toàn session

Query key có dạng `['users', sessionId, 'list', params]`. `sessionId` là định danh ngẫu nhiên được tạo mỗi lần đăng nhập; nó không phải access token.

- Placeholder data chỉ được dùng lại trong cùng session, và vòng đời session hủy và xóa query cache khi session thay đổi.
- Variables của mutation mang theo `sessionId` được ghi lại lúc người dùng thao tác (submit form hoặc mở dialog xóa). `mutationFn` kiểm tra nó ngay trước khi gọi API; request interceptor của Core chạy đồng bộ, nên thông tin xác thực của session mới không thể bị gắn vào thao tác cũ.
- Invalidate cache, thay đổi modal và thông báo chỉ chạy khi session khởi tạo vẫn còn active.
- Dialog xác nhận xóa bị đóng mà không gửi request khi session thay đổi hoặc page unmount.
- Response 401 chỉ xóa session nếu request được gửi bởi session hiện tại (so sánh theo `sessionId`, không theo token).

Request đã đến backend vẫn có thể hoàn tất sau khi logout; nó không bị rollback.

## 11. Routing và public API

`routes.tsx` khai báo route `users` tải lazy. `index.ts` chỉ export `usersRoutes`.

Tầng App đặt `{usersRoutes}` bên trong `AuthGuard` → `MainLayout`, nơi cung cấp `Suspense`. Navigation (`/users`, mục sidebar "Users") được cấu hình trong `app/layouts/main/navigation.tsx`; mục được chọn trên sidebar và breadcrumb được suy ra từ đó. Truy cập khi chưa đăng nhập sẽ bị chuyển về `/login` và quay lại đúng path, query và hash gốc sau khi đăng nhập.

## 12. Quy tắc phụ thuộc

- Feature chỉ phụ thuộc Core (`auth`, `http`, `error`), module của chính nó và thư viện bên thứ ba. Feature không import App, Shared hay feature khác.
- Import nội bộ dùng đường dẫn tương đối; import Core dùng `@/`.
- Mock cho development (`mocks/handlers/users.handlers.ts`) dùng lại schema và type của feature để contract của mock không bị lệch. Mock là hạ tầng development, không phải một tầng của ứng dụng.

## 13. Backend mock và kiểm chứng

- MSW chỉ khởi động khi `import.meta.env.DEV` là true và `VITE_ENABLE_MOCK=true`. MSW bị loại khỏi bundle production.
- Mock tạo sẵn 50 user, thêm độ trễ 500 ms và chỉ chấp nhận token demo do Mock Login cấp. Dữ liệu được reset khi reload trang.
- `public/mockServiceWorker.js` do MSW sinh ra và được loại khỏi ESLint và Prettier.
- Khi test, mock không có độ trễ, và `resetMockUsers()` khôi phục dữ liệu gốc trước mỗi test (xem [docs/testing.md](../testing.md)).

Trạng thái kiểm chứng:

| Hạng mục kiểm tra                                                        | Trạng thái     |
| ------------------------------------------------------------------------ | -------------- |
| format:check, lint, typecheck, build                                     | Pass           |
| Test tự động (unit, component, tích hợp trang với MSW)                   | Pass (jsdom)   |
| Kiểm tra thủ công trên trình duyệt (giao diện, responsive, hành vi thật) | Chưa thực hiện |

Test tự động bao phủ:

- Unit: biên của `userSchema`, query key theo session, parse và cập nhật của `useUsersSearchParams`, phạm vi session của mutation (session cũ không gửi request; mutation cũ không invalidate cache của session mới).
- Component: UsersFilter, UsersTable (nhãn, trạng thái rỗng, callback phân trang và sort, thao tác trên dòng), UserForm (validate, giá trị đã parse, phím Enter, lỗi từ server, chặn submit trùng), UserFormModal (chế độ tạo/sửa, reset khi mở lại, không đóng được khi đang submit).
- Tích hợp UsersPage: request danh sách mặc định, search có debounce (chỉ từ khóa cuối được gửi), search theo email, lọc status, đổi trang và page size, sort phía server, giá trị URL không hợp lệ, Back/Forward kèm đồng bộ ô search, reset, trạng thái rỗng và lỗi, retry, đồng bộ trang (URL vượt phạm vi, dòng cuối của trang cuối, response lỗi không kích hoạt chỉnh trang), tạo (201, dữ liệu sai, 409), sửa (điền sẵn, 200, 409), xóa (cancel, double click chỉ gửi một request, 500 rồi retry, lỗi mạng, 404), và cô lập session (không lộ danh sách giữa các session, dialog cũ đóng mà không gửi DELETE, không có thông báo từ session cũ).
- Routing (App): chuyển về login và quay lại đúng path/query/hash, lazy route và breadcrumb, logout, 404.

## 14. Hạn chế đã biết

- Xác thực là mock cho development; mọi session dùng chung một token demo, và state của session mất khi reload.
- Mock không trả 403 hay 409 khi xóa; các nhánh này đã được rà code nhưng chưa được chạy thử.
- Chưa có query chi tiết hay trang chi tiết user; không có cache chi tiết để cập nhật.
- Thao tác ghi phía server không thể hủy một khi đã được nhận.
- Hosting production cần SPA fallback về `index.html` để mở trực tiếp `/users`.
