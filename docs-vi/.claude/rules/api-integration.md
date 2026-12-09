---
paths:
  - 'src/core/http/**'
  - 'src/core/error/**'
  - 'src/features/*/api/**'
  - 'src/features/*/hooks/**'
  - 'src/features/*/types.ts'
  - 'mocks/**'
---

# Quy tắc tích hợp API

## Mục đích

Truy cập dữ liệu từ xa nhất quán và an toàn với session.

## Phạm vi

HTTP client, mô hình lỗi, module API và hook của feature, type của feature và mock MSW. Các ràng buộc an toàn session được nhắc lại như chính sách toàn cục trong [security.md](security.md).

## Quy tắc bắt buộc

- Luồng là Page → hook của feature → API của feature (`features/*/api`) → client `core/http` → backend. Component UI MUST NOT gọi API.
- Dùng `httpClient` Axios hiện có; MUST NOT tạo client trùng lặp.
- Khai báo kiểu cho request và response. Truyền `AbortSignal` từ query function (`queryFn: ({ signal })`) xuống các lời gọi API.
- Lỗi được chuẩn hoá thành `AppError` (`kind`, `status`); hiển thị thông báo an toàn, không bao giờ hiển thị payload thô từ backend.
- Giữ việc lọc, phân trang và sắp xếp ở phía server; không chuyển sang phía client. Không tự bịa endpoint hay trường hợp đồng; kiểm tra `types.ts`, [docs/features/users.md](../../docs/features/users.md) và các handler MSW.
- Giữ nguyên cơ chế gửi request an toàn với session (request interceptor đồng bộ), bảo vệ chống 401 cũ và giới hạn origin của API. Thay đổi chúng cần được phê duyệt.
- MUST NOT ghi log payload nhạy cảm hoặc token.
- Mock MSW MUST tuân theo hợp đồng thật và MUST NOT được kích hoạt trên production (`main.tsx` chặn bằng `import.meta.env.DEV` và `VITE_ENABLE_MOCK`).

## Checklist kiểm chứng

- [ ] Chỉ module API của feature gọi `httpClient`.
- [ ] Query truyền `signal`; lỗi đi qua `AppError`.
- [ ] Handler mock và type khớp với hợp đồng.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §11
- [src/core/http/http-client.ts](../../src/core/http/http-client.ts), [src/features/users/api/users.api.ts](../../src/features/users/api/users.api.ts)
