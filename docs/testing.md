# Testing

Nền tảng dùng Vitest, React Testing Library, user-event, jest-dom và MSW. Test chạy trong jsdom trên code ứng dụng thật; chỉ tầng mạng được mock.

## Lệnh

```bash
npm test            # chạy toàn bộ test một lần (vitest run)
npm run test:watch  # chế độ watch
```

Chạy một phần hoặc debug:

```bash
npx vitest run src/features/users                 # một thư mục
npx vitest run src/core/http/http-client.test.ts  # một file
npx vitest run -t "deletes the confirmed user"    # các test có tên khớp
npx vitest                                        # chế độ watch, nhấn h để xem bộ lọc
```

`screen.debug()` in DOM hiện tại; `screen.logTestingPlaygroundURL()` giúp tìm query theo role.

Chưa cấu hình coverage: chưa cài coverage provider (`@vitest/coverage-v8` hoặc `-istanbul`). Muốn thêm thì phải cài một dev dependency mới.

## Cấu trúc

```text
vitest.config.ts               Cấu hình test (kế thừa vite.config.ts)
tests/
├── setup.ts                   Setup toàn cục: jest-dom, MSW server, cô lập, polyfill jsdom
├── render-with-providers.tsx  Providers, QueryClient mới, helper session cho test
└── msw-utils.ts               Helper ghi lại request và chờ response
mocks/
├── server.ts                  MSW server cho Node (test)
├── browser.ts                 MSW worker cho trình duyệt (development)
├── handlers.ts                Handler dùng chung cho cả hai
└── handlers/users.handlers.ts Mock API của Users + resetMockUsers()
src/**/<Subject>.test.ts(x)    Test đặt cạnh đối tượng được test
```

File test đặt cạnh code mà nó kiểm tra. Helper chỉ dùng cho test nằm trong `tests/` hoặc cạnh feature dưới dạng `*.test-utils.tsx`; code production không bao giờ import chúng và chúng không bao giờ được đặt trong `src/shared`.

## Cấu hình

`vitest.config.ts` gộp `vite.config.ts` (plugin React, alias `@/`) và bổ sung:

- `environment: 'jsdom'`, phục vụ từ `http://api.test.local/` để request tới API test là cùng origin (jsdom có thực thi CORS).
- `env`: các giá trị `VITE_*` cố định. `VITE_API_BASE_URL` trỏ tới `http://api.test.local/api`, địa chỉ này không bao giờ được gọi thật.
- `setupFiles: ['./tests/setup.ts']`, `restoreMocks`, `unstubGlobals`, và timeout 20 giây mỗi test cho các test tích hợp toàn trang.

API của Vitest được import tường minh (`import { describe, it, expect } from 'vitest'`); không bật globals.

## Quy tắc cô lập

`tests/setup.ts` đảm bảo mọi test đều bắt đầu sạch:

| Khía cạnh      | Cơ chế                                                                           |
| -------------- | -------------------------------------------------------------------------------- |
| Mạng           | `server.listen({ onUnhandledFrame: 'error' })`: request không có handler sẽ fail |
| Database mock  | `resetMockUsers()` trước mỗi test (chỉ reset handler thì không reset dữ liệu)    |
| Handler ghi đè | `server.resetHandlers()` và `server.events.removeAllListeners()` sau mỗi test    |
| DOM            | `cleanup()` sau mỗi test                                                         |
| Query cache    | Mỗi lần render có một `QueryClient` mới; được hủy và xóa sau mỗi test            |
| Auth           | `clearSession()` sau mỗi test                                                    |
| Spy và global  | `restoreMocks` / `unstubGlobals`                                                 |

Mỗi file test chạy trong phạm vi module riêng, nên database mock có thể thay đổi không bị chia sẻ giữa các file. Các test trong một file chạy tuần tự.

Backend mock không có độ trễ khi test (`import.meta.env.MODE === 'test'`); mock trên trình duyệt vẫn giữ độ trễ 500 ms.

Polyfill cho jsdom (chỉ những gì Ant Design cần): `matchMedia` và `ResizeObserver`. Animation bị tắt trong provider dùng cho test (`theme.token.motion: false`) vì jsdom không bao giờ phát sự kiện `transitionend`, khiến modal đã đóng vẫn còn trong DOM.

## Render kèm providers

```tsx
import { renderWithProviders } from '../../../../tests/render-with-providers';

const { user, queryClient } = renderWithProviders(<UsersPage />, {
  initialEntries: ['/users?status=active'], // entry của MemoryRouter; null nếu UI tự có router
  authenticated: true, // tạo session qua auth store thật
});
```

`renderWithProviders` bọc UI trong `QueryClientProvider` (client mới, không retry), `ConfigProvider` và `App` của Ant Design (cho `message` và `modal`), và một `MemoryRouter`. Hàm trả về một instance `userEvent`.

Các helper khác:

- `createTestQueryClient()`: client độc lập dùng cho `renderHook`.
- `TestProviders`: cây provider không có router.
- `signInTestUser()`: tạo session với token mock và trả về `sessionId`.

Để test cách lắp route thật, render `<AppRouter />` với `initialEntries: null` và đặt URL bằng `window.history.replaceState` (AppRouter tự có `BrowserRouter`; không được lồng router vào nhau).

## Override handler MSW

Ghi đè một handler cho riêng một test bằng `server.use`; nó sẽ bị gỡ sau khi test kết thúc.

```ts
import { http, HttpResponse } from 'msw/http';

server.use(http.get(`${env.apiBaseUrl}/users`, () => HttpResponse.json({}, { status: 500 })));
server.use(http.delete(`${env.apiBaseUrl}/users/:id`, () => HttpResponse.error())); // lỗi mạng
```

Để kiểm tra ứng dụng đã gửi những gì:

```ts
const recorder = recordRequests();
// ... tương tác ...
expect(recorder.find('DELETE', '/users/50')).toHaveLength(1);
recorder.stop();
```

Để điều khiển thời điểm (vd. đổi session khi một request đang chạy), cho handler chờ một promise mà test sẽ resolve, và dùng `waitForMockedResponse(method, path)` để chờ đến khi response đã được xử lý thay vì sleep.

## Viết test cho feature mới

1. Unit test logic thuần và hook ngay cạnh đối tượng (`schemas/*.test.ts`, `hooks/*.test.tsx` dùng `renderHook`).
2. Test component hiển thị bằng `render` thường và callback (`vi.fn()`); chúng không được cần backend.
3. Thêm MSW handler của feature vào `mocks/handlers/` và đăng ký trong `mocks/handlers.ts`. Cung cấp hàm reset cho mọi dữ liệu mock có thể thay đổi và gọi nó từ `tests/setup.ts`.
4. Viết test tích hợp cho page bằng `renderWithProviders` với hook, API và MSW handler thật. Không mock hàm API của feature hay hook query/mutation trong các test này.
5. Query theo role và accessible name (`getByRole('button', { name: 'Edit Jane' })`), dùng `userEvent`, và chờ bằng `findBy*`/`waitFor`. Tránh snapshot DOM của Ant Design và sleep cố định.

## Phạm vi hiện tại

Các nhóm test (số lượng thay đổi theo thời gian; chạy `npm test` để xem con số hiện tại):

- Core: auth store, session scope, chuẩn hóa lỗi, HTTP client (header auth, chốt chặn origin, xử lý 401 theo session, abort), ErrorBoundary.
- App: chính sách retry của query client, dọn cache theo vòng đời session, so khớp navigation, tích hợp route (guard, URL quay lại, lazy route, logout, 404).
- Shared: PageLoader.
- Feature Users: schema, query key, hook URL state, phạm vi session của mutation, UsersFilter, UsersTable, UserForm, UserFormModal, và tích hợp UsersPage (danh sách, debounce search, filter, sort, phân trang, back/forward, lỗi, tạo, sửa, xóa, đồng bộ trang, cô lập session).

## Hạn chế

- jsdom không tính layout: hành vi responsive, cuộn ngang và style hiển thị không được kiểm chứng.
- Option của `Select` Ant Design được chọn qua thuộc tính `title`, và icon xóa của ô status qua class CSS, vì Ant Design không cung cấp accessible name cho chúng.
- Debounce của search được kiểm chứng qua kết quả (chỉ từ khóa cuối được gửi) với timer thật, không kiểm tra đúng khoảng 300 ms.
- `GuestGuard`/`AuthGuard` được kiểm qua các test route của `AppRouter`, không test riêng.
- Backend mock không trả 403 và 409 khi xóa, nên các trường hợp này không được test.
- Validate biến môi trường (`core/config/env.ts`) chạy lúc import và không có unit test.
- Không có test end-to-end hay test trên trình duyệt thật.
