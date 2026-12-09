# Quy tắc kiến trúc

## Mục đích

Giữ nguyên các ranh giới của Modular Monolith. Được nạp cho mọi công việc.

## Phạm vi

Toàn cục. Không có frontmatter `paths`.

## Quy tắc bắt buộc

Sáu nguyên tắc (MUST được giữ trong mọi thay đổi):

1. Một feature MUST NOT phụ thuộc vào feature khác, kể cả qua `index.ts` công khai của nó.
2. `shared/` MUST NOT chứa logic nghiệp vụ của feature.
3. `core/` chỉ chứa năng lực cấp ứng dụng (auth/session, env, HTTP, errors).
4. UI trình bày MUST NOT phụ thuộc vào API nghiệp vụ; nó nhận dữ liệu và callback.
5. Các feature SHOULD luôn có thể phát triển và kiểm thử độc lập.
6. Không trừu tượng hoá theo phỏng đoán: không có tầng CRUD tổng quát, repository, service layer, event bus hay wrapper Ant Design nếu chưa có trường hợp sử dụng cụ thể thứ hai.

Import được phép:

| Từ       | Được import                                                               | MUST NOT import     |
| -------- | ------------------------------------------------------------------------- | ------------------- |
| App      | Core, Shared, API công khai của feature (`@/features/<name>`, `index.ts`) | phần nội bộ feature |
| Core     | Core, Shared                                                              | App, Features       |
| Features | Core, Shared, phần nội bộ của chính nó                                    | App, Features khác  |
| Shared   | Shared, thư viện bên thứ ba                                               | App, Core, Features |

Ngoài ra:

- Hàm API nghiệp vụ của feature nằm bên trong feature; `core/http` luôn giữ tính tổng quát.
- App ghép các provider và route; không chứa logic nghiệp vụ của feature.
- Ngoại lệ đã ghi nhận: `mocks/` được import schema/type của Users; file test được import phần nội bộ của đối tượng được test và các helper trong `tests/`.
- MUST NOT thêm package cưỡng chế kiến trúc, microfrontend hoặc wrapper tổng quát khi chưa được phê duyệt.
- Việc cưỡng chế chỉ là review thủ công. Không bao giờ khẳng định có cưỡng chế tự động.
- Nếu một yêu cầu mâu thuẫn với các quy tắc này, hãy dừng lại, giải thích và đề xuất phương án tuân thủ.

## Checklist kiểm chứng

- [ ] Các import mới khớp với ma trận ở trên.
- [ ] Không có gì trong `shared/` biết đến thuật ngữ nghiệp vụ của feature.
- [ ] Không có component UI nào import module API, query hook hoặc store.
- [ ] Không thêm dependency hay lớp trừu tượng nào khi chưa có nhu cầu cụ thể và được phê duyệt.

## Tham chiếu

- [docs/architecture.md](../../docs/architecture.md) §5–§8, §13
- [docs/development-guide.md](../../docs/development-guide.md)
