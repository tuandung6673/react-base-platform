# React Base Platform – Kiến trúc v1.0

Tài liệu phiên bản 1.0 (mốc kiến trúc, không phải tag release). Tài liệu này mô tả những gì đã được triển khai trong repository. Các mục đánh dấu **tương lai** cần backend thật hoặc một quyết định sau này.

## 1. Tổng quan

React Base Platform là nền tảng frontend có thể tái sử dụng cho các ứng dụng React. Nền tảng cung cấp cấu trúc dự án, bộ công nghệ, quy ước và các năng lực cấp ứng dụng để dự án mới có thể bắt đầu từ đó.

Mục tiêu:

- Giảm thời gian khởi tạo dự án.
- Chuẩn hóa kiến trúc frontend và quy ước viết code.
- Giữ các module nghiệp vụ độc lập, dễ bảo trì và dễ test.
- Hỗ trợ phát triển có AI trợ giúp bằng các quy tắc rõ ràng, có tài liệu.
- Tránh trừu tượng hóa sớm và thiết kế quá mức.

## 2. Phong cách kiến trúc

Nền tảng là một **Modular Monolith**: một ứng dụng frontend duy nhất, build và deploy như một khối, nhưng mã nguồn được tổ chức thành các tầng (layer) và các feature nghiệp vụ độc lập.

Lý do:

- Trách nhiệm và ranh giới rõ ràng mà không tốn chi phí vận hành của micro-frontend.
- Một lần build, một lần deploy, một cây dependency.
- Feature có thể được thêm, gỡ bỏ hoặc test riêng; cấu trúc phát triển dần theo nhu cầu.

## 3. Bộ công nghệ

| Hạng mục        | Công nghệ                       |
| --------------- | ------------------------------- |
| Framework       | React 19                        |
| Công cụ build   | Vite 8                          |
| Ngôn ngữ        | TypeScript 6 (strict)           |
| Thư viện UI     | Ant Design 6                    |
| Routing         | React Router 8 (declarative)    |
| Client state    | Zustand 5                       |
| Server state    | TanStack Query 5                |
| HTTP client     | Axios 1                         |
| Form            | React Hook Form 7               |
| Validate schema | Zod 4                           |
| Styling         | SCSS và CSS Modules             |
| Mock API        | MSW 3                           |
| Testing         | Vitest 5, React Testing Library |
| Chất lượng code | ESLint, Prettier, EditorConfig  |
| Git hooks       | Husky, lint-staged              |

Đa ngôn ngữ (i18n) được hoãn lại cho đến khi có yêu cầu cụ thể.

## 4. Cấu trúc dự án

Cấu trúc thực tế (bỏ qua file sinh tự động):

```text
src/
├── app/                       Tầng App (composition root)
│   ├── App.tsx
│   ├── ErrorFallback.tsx
│   ├── providers/             AppProviders, query-client, session-lifecycle, antd-theme
│   ├── router/                AppRouter, guards/ (AuthGuard, GuestGuard), pages/ (Login, Dashboard, NotFound)
│   ├── layouts/               main/ (MainLayout, header, sidebar, breadcrumb, navigation), auth/ (AuthLayout)
│   └── styles/global.scss
├── core/                      Tầng Core
│   ├── auth/                  auth.store, auth.types, session-scope
│   ├── config/env.ts          Validate biến môi trường
│   ├── error/                 AppError, normalizeError, ErrorBoundary
│   └── http/http-client.ts    Axios instance và interceptor
├── features/
│   └── users/                 Feature mẫu
│       ├── api/  components/  hooks/  pages/  schemas/
│       ├── types.ts  query-keys.ts  routes.tsx
│       └── index.ts           Public API
├── shared/
│   └── ui/page-loader/        PageLoader
└── main.tsx                   Khởi động ứng dụng
mocks/                         MSW handler và dữ liệu (development và test)
tests/                         Setup và helper cho test
```

Test (`*.test.ts(x)`) đặt cạnh đối tượng được test. Thư mục chỉ được tạo khi cần; ví dụ `shared/hooks` và `shared/utils` hiện chưa có module nào.

## 5. Trách nhiệm của từng tầng

### 5.1 Tầng App

Lắp ráp ứng dụng: providers, router gốc và guard, layout, navigation, style toàn cục, và tích hợp năng lực Core với các feature. Không chứa logic nghiệp vụ của feature.

### 5.2 Tầng Core

Các năng lực cấp ứng dụng mà mọi feature đều dùng được: HTTP client, trạng thái xác thực và định danh session, cấu hình môi trường, mô hình lỗi và error boundary. Core không bao giờ import App hay Features.

### 5.3 Tầng Features

Mỗi feature là một module nghiệp vụ, sở hữu hàm API, type, schema, query key, hook, component, page, route và test của riêng nó. Feature công bố public API qua `index.ts` (hiện chỉ gồm route element). Feature không bao giờ import feature khác, kể cả qua public API.

### 5.4 Tầng Shared

Code tái sử dụng, không phụ thuộc nghiệp vụ (component UI, hook chung, tiện ích). Shared chỉ import Shared và thư viện bên thứ ba; không biết gì về Core, App hay bất kỳ feature nào.

## 6. Quy tắc phụ thuộc

| Nguồn \ Đích | App      | Core     | Features               | Shared   |
| ------------ | -------- | -------- | ---------------------- | -------- |
| App          | Cho phép | Cho phép | Chỉ qua public API     | Cho phép |
| Core         | Cấm      | Cho phép | Cấm                    | Cho phép |
| Features     | Cấm      | Cho phép | Chỉ trong cùng feature | Cho phép |
| Shared       | Cấm      | Cấm      | Cấm                    | Cho phép |

Import thư viện bên thứ ba được phép ở mọi tầng. Cần tránh phụ thuộc vòng.

Các ngoại lệ nằm ngoài các tầng ứng dụng:

- `mocks/` (hạ tầng development và test) import schema và type của feature Users để contract của mock không lệch khỏi feature. Code production không import `mocks/`, trừ `main.tsx` nạp `mocks/browser` bằng dynamic import và chỉ chạy ở development.
- File test được phép import phần nội bộ của đối tượng được test và các helper trong `tests/`. Public API production không bị mở rộng chỉ để phục vụ test.

### Sáu quy tắc bắt buộc

| #   | Quy tắc                                         | Code đáp ứng thế nào (bằng chứng)                                                                                                                                                      |
| --- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Feature không phụ thuộc feature khác            | Hiện chỉ có một feature. `features/users` chỉ import `@/core/*`, module của chính nó (đường dẫn tương đối) và thư viện. `index.ts` chỉ export `usersRoutes`.                           |
| 2   | Shared không chứa logic nghiệp vụ của feature   | `shared/ui/page-loader/PageLoader.tsx` chỉ import `antd`. Option role/status, format ngày và các thông báo nằm trong feature Users.                                                    |
| 3   | Core chỉ chứa năng lực cấp ứng dụng             | `core/` gồm auth, session scope, env, HTTP, lỗi. Không file Core nào import App hay Features.                                                                                          |
| 4   | Component UI không phụ thuộc API nghiệp vụ      | `UsersFilter`, `UsersTable`, `UserForm`, `UserFormModal` chỉ import antd, React, RHF, schema và type của feature. Chỉ `UsersPage` dùng hook; chỉ hook gọi `api/users.api.ts`.          |
| 5   | Feature phát triển và test độc lập được         | Users có unit test, component test và test tích hợp trang dùng hook, API và HTTP client thật với MSW, không cần router của App hay feature khác.                                       |
| 6   | Không trừu tượng hóa khi chưa có yêu cầu cụ thể | Không có lớp CRUD chung, repository, service, event bus hay wrapper antd. Chỉ `PageLoader` được tách ra (ba nơi dùng). Xem [Quyết định về tầng Shared](#13-quyết-định-về-tầng-shared). |

## 7. Thiết kế feature và public API

| Đường dẫn       | Trách nhiệm                                   |
| --------------- | --------------------------------------------- |
| `api/`          | Endpoint nghiệp vụ, dùng HTTP client của Core |
| `components/`   | Component hiển thị (nhận props, gọi callback) |
| `hooks/`        | Query, mutation, URL state                    |
| `pages/`        | Điều phối ở cấp trang                         |
| `schemas/`      | Zod schema (form, payload)                    |
| `types.ts`      | Type và hằng số của domain                    |
| `query-keys.ts` | Query key theo session                        |
| `routes.tsx`    | Route element tải lazy                        |
| `index.ts`      | Public API                                    |

```typescript
// Được phép (tầng App)
import { usersRoutes } from '@/features/users';

// Cấm: import sâu vào bên trong feature
import { usersRoutes } from '@/features/users/routes';
```

## 8. Quy ước import

- Import giữa các tầng dùng alias `@/`: `import { httpClient } from '@/core/http/http-client';`, `import { PageLoader } from '@/shared/ui/page-loader/PageLoader';`.
- Import bên trong một feature dùng đường dẫn tương đối: `import { useUsers } from '../hooks/useUsers';`.
- Import chỉ lấy type dùng `import type` (ESLint bắt buộc).
- Không có file barrel nào ngoài `index.ts` của feature.

## 9. Routing và providers

```text
main.tsx
└── ErrorBoundary (core) → App → AppProviders
    ├── QueryClientProvider (app/providers/query-client.ts)
    ├── ConfigProvider (antd theme) → antd App (message, modal)
    └── AppRouter: BrowserRouter → Suspense(PageLoader) → Routes
        ├── /            → Navigate tới /dashboard
        ├── GuestGuard → AuthLayout → /login
        ├── AuthGuard  → MainLayout (Suspense) → /dashboard, {usersRoutes}
        └── *            → NotFoundPage
```

- Chỉ dùng React Router ở declarative mode (`BrowserRouter`, `Routes`, `Route`, `Outlet`). Data router, loader và action nằm ngoài phạm vi.
- Feature export route **element** (`<Route path="users" … />`) để `AppRouter` đặt vào trong `Routes`.
- Các trang được tải lazy bằng `React.lazy`; `MainLayout` và `AppRouter` cung cấp `Suspense` với `PageLoader`.
- `AuthGuard` chuyển người dùng chưa đăng nhập về `/login` và giữ lại path, query và hash gốc; `GuestGuard` đưa người dùng đã đăng nhập quay về đúng vị trí đó.
- Các mục navigation (sidebar, breadcrumb) khai báo trong `app/layouts/main/navigation.tsx`; mục đang active được suy ra từ URL.
- Lỗi khi render được `core/error/ErrorBoundary` bắt và hiển thị `ErrorFallback` của App.

## 10. Quyền sở hữu state

| State                                     | Nơi sở hữu                          |
| ----------------------------------------- | ----------------------------------- |
| Dữ liệu server và cache                   | TanStack Query                      |
| Xác thực, access token, session id        | Zustand (`core/auth`), trong bộ nhớ |
| Filter, sort, trang, page size đã áp dụng | URL search parameters               |
| Giá trị form và validate                  | React Hook Form + Zod               |
| Bản nháp, dialog đang mở, lựa chọn        | State cục bộ của React              |

Nguyên tắc: giữ state gần nơi dùng, không chép dữ liệu server vào Zustand, và dùng URL cho những gì cần giữ khi Back/Forward hoặc cần chia sẻ được.

## 11. Luồng API, lỗi và session

### Luồng API

```mermaid
flowchart LR
  Page[Trang của feature] --> Hook[Hook của feature<br/>useQuery / useMutation]
  Hook --> Api[Hàm API của feature]
  Api --> Http[Core httpClient<br/>Axios]
  Http --> Backend[(Backend hoặc MSW)]
```

- `core/http/http-client.ts` lấy base URL và timeout từ env, gắn header `Authorization: Bearer <token>` và từ chối request có origin khác `VITE_API_BASE_URL` (đây là chốt chặn theo URL đã cấu hình, không bảo vệ trước mọi redirect hay adapter tùy biến).
- Mọi lỗi được chuẩn hóa thành `AppError` (`kind`: `http`, `network`, `timeout`, `cancelled`, `unknown`, kèm `status`). Feature đọc `kind`/`status` và hiển thị thông báo an toàn của riêng mình; không hiển thị payload thô từ backend.
- Chính sách retry của query (`app/providers/query-client.ts`): tối đa hai lần retry cho lỗi mạng, timeout và 5xx; không retry với 4xx, request bị hủy hoặc lỗi không xác định. Mutation không bao giờ retry.

### Luồng xác thực và session

- `setSession` lưu user và access token trong bộ nhớ và tạo một `sessionId` ngẫu nhiên mới (không suy ra từ token). Reload trang sẽ mất session.
- `app/providers/session-lifecycle.ts` hủy và xóa toàn bộ query cache mỗi khi `sessionId` thay đổi (login, logout, login lại). Cập nhật token trong cùng session thì giữ cache.
- Query key chứa `sessionId`, không bao giờ chứa token: `['users', sessionId, 'list', params]`.
- Mutation nhận `sessionId` được ghi lại tại thời điểm người dùng thao tác. `mutationFn` gọi `assertActiveSession` ngay trước khi gọi API; cập nhật cache và thông báo chỉ chạy khi session đó vẫn còn active (`core/auth/session-scope.ts`).
- Request interceptor được đăng ký dạng synchronous, nên token được đọc trong cùng call stack với bước kiểm tra session.
- 401 chỉ xóa session nếu request được gửi bởi session hiện tại (theo dõi theo từng request config). 401 đến muộn từ session cũ, kể cả dùng cùng token, không đăng xuất session mới. 403 không bao giờ đăng xuất.
- Request đã được backend nhận thì không thể hoàn tác bằng logout.

**Tương lai** (cần contract với backend): đăng nhập thật, refresh token, session lưu bền, phân quyền theo vai trò. Session ở frontend không phải ranh giới bảo mật; backend phải kiểm tra quyền cho mọi request.

## 12. Quy ước styling và viết code

- Style toàn cục trong `app/styles/`; style của component trong file `*.module.scss` đặt cạnh component; token theme Ant Design trong `app/providers/antd-theme.ts`.
- Dùng trực tiếp component Ant Design; không bọc wrapper khi không thêm hành vi; chưa dùng biến SCSS toàn cục hay design system khi chưa cần.

| Thành phần       | Quy ước                                           |
| ---------------- | ------------------------------------------------- |
| Component / file | `PascalCase` / `PascalCase.tsx`                   |
| Hook / file      | `useCamelCase` / `useCamelCase.ts`                |
| Module khác      | `kebab-case.ts` (`query-keys.ts`, `users.api.ts`) |
| Hàm, biến        | `camelCase`                                       |
| Type             | `PascalCase`                                      |
| Hằng số toàn cục | `UPPER_SNAKE_CASE`                                |
| Thư mục          | `kebab-case`                                      |
| Test             | `<Subject>.test.ts(x)` đặt cạnh đối tượng         |

TypeScript chạy strict (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`); `any` là lỗi lint; bắt buộc `import type` cho type.

## 13. Quyết định về tầng Shared

Code chỉ được chuyển vào Shared khi cùng một hành vi chung, không mang nghiệp vụ, đã có nhiều nơi dùng.

| Ứng viên                     | Nơi dùng                                       | Quyết định                                                  |
| ---------------------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| Spinner khi tải route        | AppRouter, MainLayout, AuthLayout (Suspense)   | Tách ra: `shared/ui/page-loader/PageLoader`                 |
| Format ngày                  | Chỉ UsersTable                                 | Không tách: chỉ một nơi dùng                                |
| Hook debounce                | Chỉ phần search của UsersPage                  | Không tách: chỉ một nơi dùng                                |
| Hiển thị lỗi kèm retry       | ErrorFallback (toàn trang), UsersPage (inline) | Không tách: khác ngữ nghĩa và bố cục                        |
| Option chọn role/status      | UsersFilter, UserForm                          | Không đưa vào Shared: giá trị nghiệp vụ thuộc feature Users |
| Wrapper component Ant Design | —                                              | Không làm: không thêm hành vi gì                            |

Không chuyển code vào Shared hay Core để "chuẩn bị" cho việc tái sử dụng; chỉ chuyển khi xuất hiện nơi dùng thật thứ hai và code không mang ý nghĩa nghiệp vụ.

## 14. Chiến lược test

- Vitest + React Testing Library trong jsdom; MSW (Node) chỉ mock tầng mạng, request không có handler sẽ làm test fail.
- Test đặt cạnh đối tượng được test. Test tích hợp dùng hook, hàm API của feature và HTTP client của Core thật.
- Mỗi test bắt đầu với QueryClient mới, dữ liệu mock được reset, handler được reset và session đã bị xóa.

Chi tiết: [testing.md](testing.md).

## 15. Chất lượng code và quản trị kiến trúc

Công cụ: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`; Husky chạy lint-staged khi commit.

Quy tắc kiến trúc **không được kiểm tra tự động**: không có dependency-cruiser hay rule lint nào cho ranh giới giữa các tầng. Việc tuân thủ dựa vào tài liệu này, code review (checklist trong [development-guide.md](development-guide.md#checklist-review-code)) và các quy tắc cho AI assistant. Rà soát thủ công có thể bỏ sót vi phạm; có thể bổ sung rule lint ranh giới sau này nếu team lớn lên.

Câu hỏi cho mọi thay đổi kiến trúc:

- Có giữ được tính độc lập của feature và trách nhiệm của từng tầng không?
- Có thêm dependency hay lớp trừu tượng nào mà chưa có use case cụ thể không?
- Module bị ảnh hưởng có còn test riêng được không?

## 16. Rà soát kiến trúc cuối (Day 5)

Rà soát thủ công bằng cách tìm kiếm trong repository mọi lệnh import không thuộc test trong `src/`:

- `core/*` chỉ import `core/*`, `axios`, `zod`, `zustand`, `react`.
- `shared/*` chỉ import `antd`.
- `features/users/*` import `@/core/auth/auth.store`, `@/core/auth/session-scope`, `@/core/error/app-error`, `@/core/http/http-client` và module của chính nó. Không import Shared hay App.
- `app/*` chỉ import Core, Shared và `@/features/users` (public API). `AppRouter` là nơi duy nhất dùng feature.
- Component hiển thị không import module API, hook hay store nào.

Không tìm thấy vi phạm. Đây là bằng chứng từ việc tìm kiếm và đọc code, không phải một sự bảo đảm.

## 17. Đánh đổi và những gì không làm

Các đánh đổi được chấp nhận trong v1.0:

- Quản trị thủ công thay vì kiểm tra ranh giới tự động (ít công cụ hơn, phụ thuộc nhiều hơn vào review).
- Route của feature là JSX element (lắp ráp đơn giản; không có hệ thống metadata cho route).
- Session trong bộ nhớ (không lưu bền hay refresh cho đến khi có contract với backend).

Ngoài phạm vi: micro-frontend, event bus, framework CRUD chung, design system đầy đủ, wrapper component, kiểm tra dependency tự động, i18n, Storybook, test end-to-end, API data router.
