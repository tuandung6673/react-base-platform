---
paths:
  - '**/*.test.{ts,tsx}'
  - '**/*.test-utils.tsx'
  - 'tests/**'
  - 'mocks/**'
  - 'vitest.config.ts'
---

# Quy tắc kiểm thử

## Mục đích

Test tất định, tập trung vào hành vi. [CLAUDE.md](../../CLAUDE.md) dẫn mọi công việc hiện thực tới đây, kể cả trước khi mở file test.

## Phạm vi

File test, `tests/`, `mocks/` và cấu hình Vitest.

## Quy tắc bắt buộc

- Stack: Vitest, React Testing Library, `@testing-library/user-event`, jest-dom, MSW. Import API của Vitest tường minh (không dùng globals).
- Test hành vi, không test cách hiện thực. Ưu tiên query theo khả năng truy cập (`getByRole` kèm name); dùng `userEvent`; chờ bằng `findBy*`/`waitFor`, không dùng sleep cố định.
- Dùng fixture tất định. Reset dữ liệu mock và handler, cô lập QueryClient và trạng thái auth cho từng test (do `tests/setup.ts` xử lý; giữ nguyên như vậy).
- Bao phủ thành công, lỗi, loading, rỗng và các hồi quy session liên quan (mutation cũ, đổi session, 401 cũ).
- Đặt `<Subject>.test.ts(x)` cạnh đối tượng được test; dùng helper trong `tests/` (`renderWithProviders`, `recordRequests`).
- Test tích hợp page dùng hook, API của feature và HTTP client thật cùng MSW; không mock chúng.
- MUST NOT gọi backend thật. Request không có handler phải tiếp tục làm test thất bại.
- MUST NOT bỏ qua test (`.skip`, `.only`) để được xanh, làm yếu assertion hoặc tự đặt ngưỡng coverage. Chưa cài coverage provider.
- Chạy test bằng `npm test` hoặc `npx vitest run <path>`.

## Checklist kiểm chứng

- [ ] Hành vi mới có test cho cả đường thành công và thất bại.
- [ ] Không có `.skip`/`.only`; assertion không bị làm yếu.
- [ ] Kết quả `npm test` được báo cáo trung thực.

## Tham chiếu

- [docs/testing.md](../../docs/testing.md)
- [tests/setup.ts](../../tests/setup.ts), [tests/render-with-providers.tsx](../../tests/render-with-providers.tsx)
