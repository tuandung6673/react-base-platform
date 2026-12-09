# Quy tắc bảo mật

## Mục đích

Bảo vệ thông tin xác thực, tính toàn vẹn của session và dữ liệu người dùng. Được nạp cho mọi công việc.

## Phạm vi

Toàn cục. Không có frontmatter `paths`. Các kiểm soát ở đây nhạy cảm về bảo mật: không thay đổi khi chưa được phê duyệt.

## Quy tắc bắt buộc

- MUST NOT đặt secret trong mã client hoặc biến `VITE_*`; mọi giá trị `VITE_*` đều được gửi xuống trình duyệt.
- MUST NOT ghi log token, thông tin xác thực hoặc payload nhạy cảm.
- Kiểm tra hợp lệ dữ liệu đầu vào từ bên ngoài (tham số URL, phản hồi API, env) bằng Zod hoặc thu hẹp kiểu tường minh.
- Đích chuyển hướng MUST an toàn (chỉ đường dẫn nội bộ).
- MUST NOT dùng `dangerouslySetInnerHTML` hoặc cách chèn HTML không an toàn khác.
- Bearer token MUST chỉ được gửi tới origin API đã cấu hình (kiểm tra origin trong `core/http/http-client.ts`).
- Trạng thái auth nằm trong bộ nhớ (Zustand `core/auth`). MUST NOT thêm việc lưu token vào `localStorage`/`sessionStorage`/cookie, và MUST NOT ngụ ý rằng đã có refresh token hay xác thực backend thật.
- Đăng nhập giả chỉ dành cho môi trường phát triển; auth cho production nằm ngoài baseline hiện tại.
- Phản hồi và mutation của session cũ là vấn đề nhạy cảm về bảo mật: giữ nguyên việc ghi nhận `sessionId`, `assertActiveSession` và chốt chặn 401 cũ (stale-401 guard).
- MUST NOT đọc file chứa thông tin xác thực, hoặc gửi dữ liệu dự án tới dịch vụ bên ngoài, khi chưa được cho phép rõ ràng.
- Thay đổi bất kỳ kiểm soát nào ở trên đều cần con người phê duyệt rõ ràng.

## Checklist kiểm chứng

- [ ] Không có token/secret nào trong mã, file env, log hoặc output của test.
- [ ] Không lưu token ở nơi mới; không thêm origin mới cho HTTP client.
- [ ] Các chốt chặn session trong hook và HTTP client không bị động tới hoặc đã được phê duyệt.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §11
- [src/core/http/http-client.ts](../../src/core/http/http-client.ts), [src/core/auth/session-scope.ts](../../src/core/auth/session-scope.ts)
