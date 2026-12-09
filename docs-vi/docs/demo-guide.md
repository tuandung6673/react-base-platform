# Hướng dẫn demo (10–15 phút)

Kịch bản trình bày React Base Platform cho FE Leader. Chỉ dùng mock API cho development; không có request nào gửi tới backend thật.

## Trước buổi demo

```bash
npm ci            # nếu chưa cài
npm test          # xác nhận bộ test pass trên máy này
npm run dev       # http://localhost:5173
```

- Mở editor ở thư mục gốc repository và mở trình duyệt tại `http://localhost:5173`.
- **Reset dữ liệu mock:** reload trang. Database mock (50 user có sẵn) và session đều nằm trong bộ nhớ, nên reload sẽ khôi phục dữ liệu gốc và quay về `/login`.
- Chuẩn bị sẵn một terminal thứ hai để chạy `npm test`.
- Nếu không dùng được trình duyệt, dùng [phương án dự phòng](#phương-án-dự-phòng-khi-không-có-trình-duyệt).

Dữ liệu gốc dùng trong kịch bản (từ `mocks/data/users.data.ts`): 50 user; user mới nhất đứng đầu là **Emily Brown** (`emily.brown.50@example.com`); `alex.morgan.1@example.com` thuộc về **Alex Morgan**; 13 user inactive; 5 tên chứa "Sarah"; 10 tên chứa "Wilson".

## Chương trình

| Thời gian | Nội dung                                            |
| --------- | --------------------------------------------------- |
| 1 phút    | Mục tiêu và kiến trúc                               |
| 2 phút    | Đi qua repository và các tầng                       |
| 3 phút    | Danh sách Users: tìm kiếm, lọc, sắp xếp, phân trang |
| 3 phút    | Tạo, sửa, xóa, validate, xử lý lỗi                  |
| 2 phút    | Test và an toàn session                             |
| 2 phút    | Thêm feature mới và tài liệu                        |
| 1 phút    | Hạn chế và bước tiếp theo                           |

### 1. Mục tiêu và kiến trúc (1 phút)

- Một bộ khởi tạo React có thể tái sử dụng: một SPA deploy duy nhất, code chia thành App, Core, Features và Shared (Modular Monolith).
- Trình bày bảng phụ thuộc trong [architecture.md §6](architecture.md#6-quy-tắc-phụ-thuộc) và sáu quy tắc kèm bằng chứng.

### 2. Đi qua repository (2 phút)

Mở lần lượt:

1. `src/main.tsx`: validate env, mock worker chỉ chạy ở development, error boundary.
2. `src/app/router/AppRouter.tsx`: guard, layout, `{usersRoutes}` import từ `@/features/users`.
3. `src/features/users/index.ts`: export công khai duy nhất.
4. `src/features/users/`: api → hooks → pages; component chỉ nhận props.
5. `src/core/http/http-client.ts`: header token, kiểm tra origin, xử lý 401 theo session.
6. `src/shared/ui/page-loader/PageLoader.tsx`: thứ duy nhất được tách vào Shared, và lý do các ứng viên khác bị loại ([architecture.md §13](architecture.md#13-quyết-định-về-tầng-shared)).

### 3. Danh sách Users (3 phút)

| Thao tác                                | Kết quả mong đợi                                                |
| --------------------------------------- | --------------------------------------------------------------- |
| Mở `http://localhost:5173/users?page=2` | Bị chuyển về `/login`                                           |
| Bấm **Mock Login**                      | Quay lại `/users?page=2` (giữ URL gốc)                          |
| Bấm **Users** trên sidebar              | 50 user, dòng đầu là Emily Brown, "Total 50 users"              |
| Gõ `sarah` vào ô tìm kiếm               | Sau khoảng 300 ms URL có `search=sarah`; 5 dòng                 |
| Đổi thành `wilson`                      | 10 dòng (khớp cả tên và email)                                  |
| Bấm **Reset**                           | Ô tìm kiếm trống, 50 user                                       |
| Status → Inactive                       | `status=inactive`, "Total 13 users"                             |
| Bấm tiêu đề cột **Name**                | Sắp xếp phía server; URL có `sortBy=name`                       |
| Sang trang 2, đổi page size thành 20    | URL cập nhật; đổi page size thì quay về trang 1                 |
| Bấm **Back** của trình duyệt vài lần    | Filter, sort và trang trước đó được khôi phục                   |
| Mở `/users?page=999`                    | Trang được chỉnh về trang hợp lệ cuối cùng                      |
| Mở `/users?pageSize=7&sortBy=foo`       | Dùng giá trị mặc định (10 dòng/trang, theo ngày tạo), không lỗi |

### 4. Tạo, sửa, xóa (3 phút)

Bắt đầu từ dữ liệu gốc với sort mặc định: reload, bấm **Mock Login**, rồi mở **Users** từ sidebar.

| Thao tác                                                                  | Kết quả mong đợi                                                  |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Add User**, name `A`, submit                                            | "Name must contain at least 2 characters."; không gửi request     |
| Name `Demo Create`, email `not-an-email`                                  | "Please enter a valid email address."                             |
| Email `alex.morgan.1@example.com`, submit                                 | "Email already exists." (409); dialog và giá trị đã nhập được giữ |
| Email `demo.create@example.com`, submit                                   | "User created successfully.", "Total 51 users"                    |
| **Edit** Emily Brown, đổi tên thành `Emily Updated`, bấm **Save Changes** | "User updated successfully."; dòng được cập nhật                  |
| **Delete** một dòng, bấm **Cancel**                                       | Dialog ghi tên user; không có gì bị xóa                           |
| Sang trang 6 (51 user → một dòng: Alex Morgan, user cũ nhất)              | Trang cuối chỉ có một dòng                                        |
| **Delete** Alex Morgan, xác nhận                                          | "User deleted successfully.", "Total 50 users", chuyển về trang 5 |

Lưu ý cho người xem: các nút bị khóa khi request đang chạy (không submit trùng), và dialog không đóng được khi đang lưu.

### 5. Test và an toàn session (2 phút)

```bash
npm test
npx vitest run src/features/users/pages/UsersPage.session.test.tsx
```

Giải thích dựa trên `src/features/users/pages/UsersPage.session.test.tsx` và `src/core/http/http-client.test.ts`:

- Query key chứa một `sessionId` ngẫu nhiên, không chứa token; cache bị xóa mỗi lần login/logout.
- Mutation do session cũ khởi tạo không bao giờ được gửi kèm token của session mới.
- Dialog xóa mở trước khi logout sẽ đóng mà không gửi DELETE.
- 401 đến muộn từ session cũ không thể đăng xuất session mới, kể cả khi dùng cùng token.

### 6. Thêm feature mới (2 phút)

Mở [development-guide.md – Thêm một feature mới](development-guide.md#thêm-một-feature-mới): ví dụ Products chỉ động đến `src/features/products/**`, một dòng trong `AppRouter.tsx`, một mục trong `navigation.tsx`, mock handler và test. Trình bày checklist review code.

### 7. Hạn chế và bước tiếp theo (1 phút)

- Chỉ có xác thực mock; chưa có backend thật, refresh token, lưu session hay RBAC.
- Chỉ test trong jsdom; chưa có test trên trình duyệt thật, E2E hay báo cáo coverage.
- Quy tắc kiến trúc được đảm bảo bằng review, không bằng công cụ.
- Tiếp theo: contract với backend thật và đăng nhập, pipeline deploy, tùy chọn thêm coverage và lint ranh giới. Xem [handover.md](handover.md).

## Phương án dự phòng khi không có trình duyệt

1. Chạy `npm test` và đi qua tên các test trong `UsersPage.list.test.tsx`, `UsersPage.mutations.test.tsx`, `UsersPage.session.test.tsx`.
2. Chạy `npm run build` và chỉ ra chunk lazy riêng `UsersPage-*.js` trong output.
3. Đi qua code như phần 2.

## Câu hỏi có thể gặp

**Vì sao chọn Modular Monolith mà không phải micro-frontend?** Một team và một lần deploy; ranh giới đến từ thư mục và quy tắc, không tốn chi phí tích hợp lúc chạy. Sau này có thể tách feature ra nếu cần vì các feature không phụ thuộc nhau.

**Vì sao dùng cả Zustand và TanStack Query?** Mỗi thư viện sở hữu một loại state khác nhau. TanStack Query sở hữu dữ liệu server (cache, refetch, invalidate); Zustand chỉ giữ session. Dữ liệu server không bao giờ bị chép vào Zustand.

**Vì sao đặt filter trên URL?** Back/Forward, link giữ nguyên khi reload và việc chia sẻ hoạt động mà không cần thêm code, và URL là nguồn duy nhất cho query key.

**Vì sao không có lớp CRUD chung hay wrapper antd?** Hiện chỉ có một feature. Một lớp chung thiết kế từ một ví dụ duy nhất sẽ trói buộc feature tiếp theo. Việc tách chỉ diễn ra khi có nơi dùng thật thứ hai (như đã làm với `PageLoader`).

**Vì sao feature chỉ export route?** Tầng App không cần gì khác. Public API nhỏ giúp feature dễ thay thế và ngăn code khác phụ thuộc vào phần nội bộ.

**Không có dependency-cruiser thì đảm bảo quy tắc thế nào?** Bằng checklist review, tài liệu và quy tắc cho AI. Đây là đánh đổi có chủ đích của v1.0; có thể thêm rule lint sau. Lần rà soát thủ công ở Day 5 không tìm thấy vi phạm.

**Xác thực đã sẵn sàng cho production chưa?** Chưa. Mock Login bị khóa trong bản build production và backend phải kiểm tra quyền cho mọi request. Đăng nhập thật, refresh và lưu session cần contract với backend.

**Đã test đến mức nào?** Unit test, component test và test tích hợp trang trong jsdom với MSW cho Core, routing của App và feature Users. Chưa đo tỷ lệ coverage và chưa có test trên trình duyệt thật.

**Mock có thể gọi tới server thật không?** Không. Ở development, worker trả lời cho `VITE_API_BASE_URL/users`; trong test, request không có handler sẽ fail. Bản build production không bao giờ khởi động mock.
