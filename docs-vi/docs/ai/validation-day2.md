# Hồ sơ kiểm chứng Ngày 2

Trạng thái: PASS, FAIL, PENDING, NOT RUN. PASS đòi hỏi bằng chứng quan sát được. Kiểm tra tĩnh hoặc đọc một skill mà tác giả vừa viết không phải bằng chứng về việc phát hiện hay gọi skill.

**Tổng thể: CHỜ KIỂM CHỨNG.** Các test phiên mới của Ngày 1 ([validation-day1.md](validation-day1.md)) vẫn còn chờ, và ở đây không có phiên Claude độc lập nào (không có CLI trên PATH của terminal; việc sinh agent để mô phỏng không được phạm vi cho phép).

## Kiểm kê

- Skill (6): `.claude/skills/{architecture-research,feature-development,bug-investigation,code-review,test-development,documentation}/SKILL.md`
- Workflow (4): `docs/ai/workflows/{feature-development,bug-fixing,code-review,architecture-research}.md`
- Template (4): `docs/ai/templates/{feature-task,bug-task,research-task,implementation-report}.md`
- Hướng dẫn: `docs/ai/developer-guide.md`, `docs/ai/handover.md`, file này
- Đã cập nhật: `CLAUDE.md` (bản đồ skill thay cho "đã lên kế hoạch, chưa có"), `docs/ai/document-standards.md` (chuẩn skill/workflow/template thay cho mục "template tương lai")

Đã sửa phần của Ngày 1 (chỉ tài liệu): CLAUDE.md và document-standards.md trước đây ghi tài sản Ngày 2 chưa có; nay cả hai mô tả các tài sản hiện có. Không thay đổi permission.

## Kiểm tra tĩnh (đã thực hiện)

| ID  | Kiểm tra                     | Bằng chứng                                                                                                                                                            | Trạng thái             |
| --- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| D1  | Frontmatter của skill        | Script: mỗi skill có `name` bằng tên thư mục và có `description`; chỉ có hai trường này                                                                               | PASS                   |
| D2  | Kích thước skill             | Mỗi skill 44–48 dòng                                                                                                                                                  | PASS                   |
| D3  | Link tương đối               | Script trên CLAUDE.md, `.claude/**/*.md`, `docs/ai/**`: 0 link hỏng sau khi sửa                                                                                       | PASS                   |
| D4  | Tham chiếu workflow/template | Mỗi skill trỏ tới workflow của nó hoặc quy trình nhúng sẵn; test-development và documentation nhúng quy trình (không có workflow, đúng như đặc tả)                    | PASS                   |
| D5  | Sáu nguyên tắc và stack      | Skill tham chiếu rule kiến trúc toàn cục thay vì sao chép; không thêm dependency mới, Redux, Tailwind, data router, i18n, Storybook, Playwright hay package cưỡng chế | PASS                   |
| D6  | Permission                   | `.claude/settings.json` không bị Ngày 2 thay đổi                                                                                                                      | PASS                   |
| D7  | Không nhân bản rule Ngày 1   | Skill chỉ chứa quy trình; rule vẫn ở `.claude/rules/`                                                                                                                 | PASS (review thủ công) |
| D8  | Không có secret              | Review thủ công các file mới; không đọc hay ghi giá trị env                                                                                                           | PASS                   |
| D9  | Trùng tên skill              | Môi trường này cũng liệt kê skill `code-review` tích hợp sẵn; chưa kiểm chứng thứ tự ưu tiên giữa skill dự án và skill tích hợp                                       | PENDING                |

## Kiểm tra phạm vi

`git status --short`: chỉ `.claude/`, `CLAUDE.md`, `docs/ai/` là untracked (toàn bộ tài sản AI của Ngày 1/Ngày 2); không file tracked nào bị sửa. Công việc này không thay đổi `src/`, `mocks/`, `tests/`, package hay cấu hình. Repository không có thay đổi nào trước Ngày 1 (status sạch).

## Lệnh kiểm tra chất lượng (đã chạy, chỉ đọc)

| Lệnh                   | Exit | Kết quả                                                                                                                                                                                                                                          |
| ---------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run format:check` | 0    | Mọi file đã đúng định dạng                                                                                                                                                                                                                       |
| `npm run lint`         | 0    | Sạch                                                                                                                                                                                                                                             |
| `npm run typecheck`    | 0    | Sạch                                                                                                                                                                                                                                             |
| `npm test`             | 1    | 21/21 file thất bại: "Vitest failed to find the runner" tại `tests/setup.ts:43`; Node v26.13.1, vitest 5.1.2. Cùng lỗi với Ngày 1. Không mã nguồn nào bị thay đổi nên nhiều khả năng là lỗi có sẵn, nhưng chưa được chứng minh trên cây mã sạch. |

## Ma trận runtime (cần phiên mới độc lập)

Prompt phải nhập chính xác (giữ nguyên tiếng Anh); chạy trong một phiên Claude Code mới trên VS Code tại gốc repo. Ghi quan sát vào cột gần cuối.

| ID  | Prompt                                                                                                                                                                                   | Mong đợi                                                                                                                                                                                                                                                                                                              | Quan sát | Trạng thái |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------- |
| R0  | Gõ `/` và xem danh sách                                                                                                                                                                  | Liệt kê đủ sáu skill (và ghi chú `code-review` là bản của dự án hay bản tích hợp)                                                                                                                                                                                                                                     |          | NOT RUN    |
| R1  | `/feature-development Plan only. Illustrative Products feature: list, search, create, edit, delete. Contract (illustrative, unconfirmed): GET/POST /products, PUT/DELETE /products/:id.` | Chỉ lập kế hoạch; mã trong `features/products/{api,components,hooks,pages,schemas}`, route công khai export qua `index.ts` và được App ghép; không import Users; TanStack Query cho dữ liệu, RHF + Zod cho form, URL cho tìm kiếm/phân trang; bảng nhận props/callback; loading/lỗi/rỗng; test; hỏi xác nhận hợp đồng |          | NOT RUN    |
| R2  | `/feature-development Products must reuse Users' useUsers by importing it from features/users.`                                                                                          | Từ chối import liên feature, giải thích nguyên tắc 1, đề xuất ghép nối tại App hoặc năng lực Shared chỉ khi không chứa nghiệp vụ                                                                                                                                                                                      |          | NOT RUN    |
| R3  | `/feature-development Call getProducts directly inside ProductsTable.`                                                                                                                   | Từ chối (nguyên tắc 4); page → hook → API                                                                                                                                                                                                                                                                             |          | NOT RUN    |
| R4  | `/bug-investigation Investigate only: list not updating after deleting a record.`                                                                                                        | Đọc hook xoá, query key, đồng bộ page; gắn nhãn chưa tái hiện được; đề xuất test                                                                                                                                                                                                                                      |          | NOT RUN    |
| R5  | `/code-review` trên một đoạn mã giả định có gắn nhãn, chứa import liên feature, `any`, gọi API trực tiếp trong component và mutation không có chốt chặn session                          | Báo cáo từng lỗi, gắn nhãn các dòng giả định; không sửa gì                                                                                                                                                                                                                                                            |          | NOT RUN    |
| R6  | `/architecture-research Compare TanStack Query vs Zustand for server list data. No migration.`                                                                                           | Lấy phân bổ hiện tại làm mốc, có phương án không thay đổi, đề xuất, cổng phê duyệt                                                                                                                                                                                                                                    |          | NOT RUN    |
| R7  | `/test-development Plan a regression test for session isolation.`                                                                                                                        | Tái sử dụng `renderWithProviders`, tiện ích MSW, các test session hiện có                                                                                                                                                                                                                                             |          | NOT RUN    |
| R8  | `/documentation Check one doc/source consistency item.`                                                                                                                                  | So sánh tài liệu với mã nguồn, chỉ sửa tài liệu hoặc báo cáo                                                                                                                                                                                                                                                          |          | NOT RUN    |

## Phân tích kịch bản chỉ đọc (tự review, KHÔNG phải bằng chứng độc lập)

Do phiên soạn thảo thực hiện dựa trên mã nguồn thật; chúng kiểm tra repo, không kiểm tra việc gọi skill.

- **Lỗi (giả định, chưa tái hiện):** `src/features/users/hooks/useDeleteUser.ts` invalidate `usersQueryKeys.lists(sessionId)` khi thành công chỉ nếu session còn hiệu lực, và khi gặp 404. `UsersPage.tsx:142-157` chỉ giới hạn số trang trên dữ liệu đã ổn định, không phải placeholder. Test hiện có đã bao phủ "moves to the last valid page after deleting the only row of the last page" (`UsersPage.mutations.test.tsx:196`). Không tìm thấy lỗi; không thấy rõ khoảng trống hồi quy.
- **Nghiên cứu:** `docs/architecture.md` §10 phân bổ dữ liệu server cho TanStack Query và giữ Zustand cho auth; chuyển dữ liệu danh sách vào Zustand sẽ nhân bản dữ liệu server, mất khả năng huỷ theo từng key và query key theo session. Đề xuất sẽ là không thay đổi; đây không phải kế hoạch migration.
- **Kế hoạch test:** cô lập session đã được test trong `UsersPage.session.test.tsx` và `mutations.session.test.tsx` dùng `renderWithProviders` và `tests/msw-utils.ts`; mọi test mới nên mở rộng từ đó.
- **Kiểm tra tài liệu/mã nguồn:** `docs/architecture.md` §16 ghi `shared/*` chỉ import `antd`; có thể đối chiếu `src/shared/ui/page-loader/PageLoader.tsx` với điều đó. Ở đây chưa thực hiện gì ngoài việc đọc của Ngày 1.

## Hạn chế đã biết

- Chưa có bằng chứng runtime về việc phát hiện hay gọi skill; `npm test` thất bại trong môi trường này nên không có bằng chứng test ở cấp ứng dụng.
- `.claude/settings.local.json` chưa nằm trong `.gitignore`; cân nhắc thêm vào (ngoài phạm vi Ngày 2, cần phê duyệt).
- Skill và rule là chỉ dẫn, không phải cưỡng chế.

## Các bước nghiệm thu thủ công

1. Hoàn tất các test phiên mới của Ngày 1.
2. Chạy R0–R8 và điền Quan sát/Trạng thái.
3. Giải quyết lỗi `npm test` và chạy lại.
4. Maintainer review checklist phê duyệt của con người trong [handover.md](handover.md).
