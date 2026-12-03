# Hướng dẫn phát triển

Hướng dẫn thực hành cho developer mới tham gia dự án hoặc cần thêm feature. Quy tắc kiến trúc được giải thích trong [architecture.md](architecture.md); chi tiết về test trong [testing.md](testing.md).

## 1. Yêu cầu

| Công cụ | Phiên bản                                                                        |
| ------- | -------------------------------------------------------------------------------- |
| Node.js | `^22.22.2`, `^24.15.0` hoặc `>=26` (khuyến nghị Node 24 LTS)                     |
| npm     | 10 trở lên (lockfile v3; đã kiểm chứng với npm 11)                               |
| Git     | Phiên bản gần đây bất kỳ (Husky cài pre-commit hook khi chạy `npm ci`/`install`) |

Khoảng phiên bản Node được suy ra từ các dependency đã cài (jsdom 31, Vitest 5, React Router 8, lint-staged 17). Node cũ hơn sẽ lỗi khi cài đặt hoặc khi chạy test. Kiểm tra bằng `node -v`.

Extension VS Code nên cài: ESLint, Prettier. Quy tắc format lấy từ `.prettierrc.json` và `.editorconfig` (LF, 2 dấu cách, nháy đơn, độ rộng dòng 100).

## 2. Cài đặt từ đầu

```bash
git clone <repository-url>
cd react-base-platform
npm ci
npm run dev
```

Mở `http://localhost:5173` → **Mock Login** → **Users**.

npm 11 có thể in cảnh báo `install-scripts ... @parcel/watcher` (dependency tùy chọn của `sass`). Có thể bỏ qua; dự án build được mà không cần script đó.

Kiểm tra lại cài đặt:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## 3. Cấu hình

| Nhu cầu                                 | Cần thay đổi                                                                                                                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ghi đè cấu hình cá nhân khi development | Tạo `.env.development.local` (git bỏ qua) chứa các biến cần ghi đè                                                                                                                 |
| Cho development gọi backend thật        | `VITE_ENABLE_MOCK=false` và `VITE_API_BASE_URL=<backend>/api` trong `.env.development.local`                                                                                       |
| Origin API cho production               | `VITE_API_BASE_URL` trong `.env.production` (hoặc biến môi trường lúc build), rồi build lại                                                                                        |
| Thêm một biến môi trường                | `.env.example`, `.env.development`, `.env.production`, schema trong `src/core/config/env.ts`, type trong `src/vite-env.d.ts`, bảng trong README, và `env` trong `vitest.config.ts` |

Ví dụ với PowerShell:

```powershell
Set-Content -Encoding utf8 .env.development.local "VITE_ENABLE_MOCK=false`nVITE_API_BASE_URL=http://localhost:8080/api"
```

Khởi động lại `npm run dev` sau khi sửa file env. Mọi giá trị `VITE_*` đều nằm trong bundle gửi xuống trình duyệt; tuyệt đối không đặt secret vào đó.

## 4. Quy trình làm việc hằng ngày

1. Chạy `npm run dev` và làm việc trong `src/`.
2. Chạy test có trọng tâm khi đang code: `npm run test:watch` hoặc `npx vitest run src/features/users`.
3. Trước khi commit: `npm run lint`, `npm run typecheck`, `npm test`.
4. Commit. Pre-commit hook chạy ESLint `--fix` và Prettier trên các file đã stage.

## 5. Quy ước

- Các tầng và import được phép: [architecture.md §6](architecture.md#6-quy-tắc-phụ-thuộc).
- Import giữa các tầng dùng `@/…`; import bên trong feature dùng đường dẫn tương đối.
- Đặt tên: component và file của nó `PascalCase`, hook `useCamelCase`, module khác `kebab-case.ts`, thư mục `kebab-case`, test `<Subject>.test.ts(x)` đặt cạnh đối tượng.
- Dùng `import type` cho import chỉ lấy type; không dùng `any`.
- Dùng trực tiếp component Ant Design. Style bằng file `*.module.scss` đặt cạnh component.

## Thêm một feature mới

Ví dụ: một feature giả định tên **Products**. Các đoạn code minh họa quy ước; feature này không tồn tại trong repository.

### Các file

```text
src/features/products/
├── api/products.api.ts
├── components/ProductsTable.tsx
├── hooks/useProducts.ts
├── pages/ProductsPage.tsx
├── types.ts
├── query-keys.ts
├── routes.tsx
└── index.ts
mocks/handlers/products.handlers.ts
```

Chỉ thêm `schemas/`, hook mutation và hook URL state khi feature thật sự cần. Học theo pattern trong `src/features/users`, không sao chép nguyên thư mục.

### Bước 1 – Type và API

```ts
// features/products/types.ts
export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface ProductsResponse {
  items: Product[];
  total: number;
}
```

```ts
// features/products/api/products.api.ts
import { httpClient } from '@/core/http/http-client';

import type { ProductsResponse } from '../types';

export async function getProducts(signal?: AbortSignal): Promise<ProductsResponse> {
  const response = await httpClient.get<ProductsResponse>('/products', { signal });

  return response.data;
}
```

- Đường dẫn tính tương đối so với `VITE_API_BASE_URL`. Client của Core tự gắn token, timeout và kiểm tra origin.
- Lỗi trả về dưới dạng `AppError` (`kind`, `status`). Chuyển chúng thành thông báo cho người dùng ở page; không hiển thị thông báo thô từ backend mà bạn không kiểm soát.

### Bước 2 – Query key và hook

```ts
// features/products/query-keys.ts
export const productsQueryKeys = {
  all: (sessionId: string | null) => ['products', sessionId] as const,
  list: (sessionId: string | null) => [...productsQueryKeys.all(sessionId), 'list'] as const,
};
```

```ts
// features/products/hooks/useProducts.ts
import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/core/auth/auth.store';

import { getProducts } from '../api/products.api';
import { productsQueryKeys } from '../query-keys';

export function useProducts() {
  const sessionId = useAuthStore((state) => state.sessionId);
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: productsQueryKeys.list(sessionId),
    queryFn: ({ signal }) => getProducts(signal),
    enabled: status === 'authenticated' && sessionId !== null,
  });
}
```

- Luôn đặt `sessionId` (không bao giờ là token) ở vị trí thứ hai của key.
- Mutation: làm theo `features/users/hooks/useCreateUser.ts`. Truyền `sessionId` trong variables, gọi `assertActiveSession(sessionId)` đầu tiên trong `mutationFn`, và chỉ invalidate `productsQueryKeys.list(sessionId)` trong `onSuccess` khi `isActiveSession(sessionId)`.

### Bước 3 – Component và page

- Component nhận dữ liệu và callback qua props (`ProductsTable({ products, loading, onEdit })`). Component không được import hàm API, hook hay auth store.
- Page gọi hook, chuyển lỗi thành thông báo và truyền dữ liệu xuống.
- State của danh sách cần giữ khi Back/Forward (filter, sort, trang) đặt trong URL; xem `features/users/hooks/useUsersSearchParams.ts` (parse bằng Zod, có giá trị dự phòng).
- Form: React Hook Form với `zodResolver(schema)`; xem `features/users/components/UserForm.tsx`.

### Bước 4 – Route và public API

```tsx
// features/products/routes.tsx
/* eslint-disable react-refresh/only-export-components -- this module declares routes, not components */
import { lazy } from 'react';
import { Route } from 'react-router';

const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((module) => ({ default: module.ProductsPage })),
);

export const productsRoutes = <Route path="products" element={<ProductsPage />} />;
```

```ts
// features/products/index.ts
export { productsRoutes } from './routes';
```

### Bước 5 – Lắp vào App và navigation

```tsx
// app/router/AppRouter.tsx
import { productsRoutes } from '@/features/products';

<Route element={<AuthGuard />}>
  <Route element={<MainLayout />}>
    <Route path="dashboard" element={<DashboardPage />} />
    {usersRoutes}
    {productsRoutes}
  </Route>
</Route>;
```

Thêm một mục sidebar trong `app/layouts/main/navigation.tsx` (`{ key: 'products', label: 'Products', path: '/products', icon: <ShoppingOutlined /> }`). Mục được chọn trên sidebar và breadcrumb được suy ra từ đây.

### Bước 6 – Mock handler

```ts
// mocks/handlers/products.handlers.ts
import { http, HttpResponse } from 'msw/http';

import { env } from '@/core/config/env';

const BASE_URL = `${env.apiBaseUrl.replace(/\/+$/, '')}/products`;

export const productsHandlers = [
  http.get(BASE_URL, () => HttpResponse.json({ items: [], total: 0 })),
];
```

Đăng ký trong `mocks/handlers.ts`: `export const handlers = [...usersHandlers, ...productsHandlers];`. Nếu handler giữ dữ liệu có thể thay đổi, hãy export một hàm reset và gọi nó trong `beforeEach` ở `tests/setup.ts` (giống `resetMockUsers`).

### Bước 7 – Test

```tsx
// features/products/pages/ProductsPage.test.tsx
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { renderWithProviders } from '../../../../tests/render-with-providers';
import { ProductsPage } from './ProductsPage';

describe('ProductsPage', () => {
  it('shows an error when the list cannot be loaded', async () => {
    server.use(
      http.get(`${env.apiBaseUrl}/products`, () => HttpResponse.json({}, { status: 500 })),
    );

    renderWithProviders(<ProductsPage />, { authenticated: true });

    expect(await screen.findByText('Unable to load products')).toBeInTheDocument();
  });
});
```

Viết unit test cho schema và hook, component test với props thuần và `vi.fn()`, và test page với hook thật cùng MSW. Xem [testing.md](testing.md#viết-test-cho-feature-mới).

### Checklist cho feature mới

- [ ] Bên ngoài feature chỉ import `index.ts`, và chỉ tầng App được import.
- [ ] Không import từ feature khác, từ `@/app`, và không đưa code feature vào Shared/Core.
- [ ] Query key có `sessionId`; mutation kiểm tra session trước khi gửi.
- [ ] Component nhận dữ liệu qua props; chỉ page dùng hook.
- [ ] Route tải lazy và được lắp trong `AppRouter`; đã thêm mục navigation.
- [ ] Đã đăng ký mock handler (và reset trong test nếu có state).
- [ ] Đã thêm test; `lint`, `typecheck`, `test`, `build` đều pass.
- [ ] Đã viết `docs/features/<feature>.md`.

## 6. Đặt code ở đâu?

| Bạn cần…                                                       | Đặt vào                                                                                      |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Endpoint, type, quy tắc hay thông báo của một domain nghiệp vụ | Feature đó                                                                                   |
| Thứ mà hai feature cùng cần và mang ý nghĩa nghiệp vụ          | Giữ một bản ở mỗi feature cho đến khi domain rõ ràng; không bao giờ import chéo giữa feature |
| Mảnh UI/hook/tiện ích không mang nghiệp vụ, dùng ở nhiều nơi   | `shared/` (chỉ sau khi có nơi dùng thật thứ hai)                                             |
| Năng lực toàn ứng dụng (HTTP, auth, config, mô hình lỗi)       | `core/`                                                                                      |
| Providers, route, layout, navigation, style toàn cục           | `app/`                                                                                       |

**Không** đặt vào Shared: danh sách role/status, format theo domain, thông báo của feature, lời gọi API. **Không** đặt vào Core: bất cứ thứ gì biết endpoint hay type của một feature.

### Chọn nơi đặt state

| Câu hỏi                                                                     | Nơi sở hữu                 |
| --------------------------------------------------------------------------- | -------------------------- |
| Dữ liệu có đến từ server không?                                             | TanStack Query             |
| Có cần khôi phục khi Back/Forward hoặc mở link chia sẻ không?               | URL search parameters      |
| Có phải giá trị form hay lỗi validate không?                                | React Hook Form + Zod      |
| Có cần dùng toàn ứng dụng mà không phải dữ liệu server (vd. session) không? | Zustand trong `core/`      |
| Mọi thứ còn lại (dialog đang mở, text nháp, dòng đang chọn)                 | `useState` trong component |

## 7. Các thay đổi thường gặp

| Thay đổi                              | File                                                                                                                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thêm feature                          | `src/features/<name>/**`, `app/router/AppRouter.tsx`, `app/layouts/main/navigation.tsx`, `mocks/handlers/*`, `mocks/handlers.ts`, test, tài liệu                          |
| Chuyển từ mock sang backend thật      | `.env.*` (`VITE_ENABLE_MOCK=false`, `VITE_API_BASE_URL`); đăng nhập thật trong `app/router/pages/LoginPage.tsx` gọi API của feature/core rồi `setSession`; CORS ở backend |
| Đổi origin API                        | Chỉ `VITE_API_BASE_URL` (HTTP client và mock đều đọc biến này)                                                                                                            |
| Theme                                 | `app/providers/antd-theme.ts` (token), `app/styles/global.scss`                                                                                                           |
| Layout, header, sidebar               | `app/layouts/main/**`, `app/layouts/auth/**`                                                                                                                              |
| Component tái sử dụng không nghiệp vụ | `shared/ui/<kebab-name>/<PascalName>.tsx` + test, khi đã có nhiều nơi dùng                                                                                                |
| Thêm test                             | `<Subject>.test.ts(x)` đặt cạnh đối tượng; helper trong `tests/`                                                                                                          |

## Checklist review code

- [ ] Import tuân theo ma trận phụ thuộc; không import chéo feature hay import sâu vào feature.
- [ ] Không thêm logic nghiệp vụ vào Shared hay Core.
- [ ] Component hiển thị không import API, query hay store.
- [ ] Không có lớp trừu tượng mới nếu chưa có ít nhất một nơi dùng cụ thể, hiện tại.
- [ ] Dữ liệu server không bị chép vào Zustand hay state cục bộ.
- [ ] Query key có `sessionId`; mutation ghi lại và kiểm tra nó; không có token trong key hay log.
- [ ] Lỗi được xử lý qua `AppError` và hiển thị bằng thông báo an toàn; 403 không đăng xuất.
- [ ] Form validate bằng Zod; submit được chặn gửi trùng.
- [ ] Nút icon và input có accessible name; dùng được bằng bàn phím.
- [ ] Test bao phủ hành vi; không có sleep cố định; không gọi mạng thật.
- [ ] Tài liệu được cập nhật khi hành vi hoặc cấu trúc thay đổi.

## 8. Xử lý sự cố

| Triệu chứng                                                           | Nguyên nhân và cách xử lý                                                                                                                                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm ci` cảnh báo `EBADENGINE`, hoặc test/lint-staged không khởi động | Node không được hỗ trợ. Dùng Node `^22.22.2`, `^24.15.0` hoặc `>=26`.                                                                                                                                                    |
| Trang trắng, console báo `Invalid environment configuration`          | Một giá trị `VITE_*` bị thiếu hoặc sai (vd. `VITE_API_BASE_URL` thiếu `http(s)://`, timeout không phải số). Sửa file env và khởi động lại dev server.                                                                    |
| Trang Users báo "Unable to load users" khi development                | Mock đang tắt (`VITE_ENABLE_MOCK` khác `true`) và không có backend chạy ở `VITE_API_BASE_URL`, hoặc worker đăng ký thất bại. Kiểm tra console có dòng `[MSW] Mocking enabled.` không.                                    |
| Không tìm thấy MSW worker / worker lỗi thời                           | Thiếu `public/mockServiceWorker.js` hoặc file thuộc phiên bản MSW khác. Tạo lại bằng `npx msw init public` (không sửa tay file này).                                                                                     |
| Request bị chặn trên trang lẽ ra phải gọi backend thật                | Worker đăng ký từ một phiên dev trước vẫn còn hoạt động trên origin đó. DevTools → Application → Service Workers → Unregister, hoặc Clear site data.                                                                     |
| Bị chuyển về `/login` sau khi reload                                  | Đúng thiết kế: session chỉ nằm trong bộ nhớ. Đăng nhập lại.                                                                                                                                                              |
| Bị đăng xuất sau một lời gọi API                                      | Backend trả 401 cho một request của session hiện tại. 403 không đăng xuất.                                                                                                                                               |
| 404 khi mở trực tiếp `/users` trên bản đã deploy                      | Server thiếu SPA fallback về `index.html`. `npm run preview` có sẵn; cần cấu hình trên host.                                                                                                                             |
| Nút Mock Login bị khóa                                                | Đang chạy bản production (`npm run build` / `preview`). Mock login chỉ hoạt động trong `npm run dev`.                                                                                                                    |
| Lỗi lint khi commit                                                   | Chạy `npm run lint:fix` và `npm run format`, rồi stage lại.                                                                                                                                                              |
| Format check báo lỗi ở file bạn không sửa                             | Do ký tự xuống dòng. `.gitattributes` ép LF khi checkout; bản clone tạo trước khi có file này có thể vẫn chứa CRLF. Chạy `git rm --cached -r . -q` rồi `git reset --hard` trên working tree sạch, hoặc `npm run format`. |
| Test fail với lỗi request không có handler                            | MSW không có handler cho request đó. Thêm handler (hoặc `server.use(...)` trong test). Xem [testing.md](testing.md#override-handler-msw).                                                                                |
