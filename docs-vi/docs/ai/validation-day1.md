# Hồ sơ kiểm chứng Ngày 1

Chú giải trạng thái: PASS, FAIL, PENDING, NOT RUN. PASS đòi hỏi bằng chứng quan sát được; chỉ có tài liệu thì không bao giờ được tính.

**Trạng thái tổng thể: HOÀN THÀNH, CÒN CHỜ CON NGƯỜI XÁC MINH.** Các kiểm tra tĩnh đã xong; việc nạp trong phiên mới và các test hành vi độc lập (nhóm F, nhóm B) đang chờ con người thực hiện.

## Môi trường và hạn chế

- Ngày soạn: 2026-12-04. Claude Code CLI không có trên PATH của shell soạn thảo, nên không ghi lại được phiên bản.
- Các quy ước đã được đối chiếu với https://code.claude.com/docs/en/memory, `/settings`, `/permissions`, `/skills` (đã tải tất cả). Các sự kiện được dùng: hỗ trợ `.claude/rules/*.md`; danh sách YAML `paths` để giới hạn phạm vi; rule không giới hạn được nạp khi khởi động; rule theo phạm vi được nạp khi Claude đọc/sửa file khớp; deny > ask > allow; `.claude/settings.json` là file dùng chung của dự án.
- Phiên soạn thảo không thể chứng minh việc nạp trong phiên mới (chính nó đã viết các file). Không thêm hay để lại marker tạm nào; quy trình dùng marker được ghi bên dưới.

## Phạm vi của các rule theo đường dẫn

| Rule                | Glob                                                                                                                                                          | Lý do                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| react.md            | `src/**/*.tsx`, `src/**/hooks/**/*.ts`, `tests/**/*.tsx`                                                                                                      | Component, page, hook, helper test dạng TSX                     |
| typescript.md       | `**/*.{ts,tsx}`, `tsconfig*.json`                                                                                                                             | Toàn bộ TS gồm test, mock, cấu hình                             |
| api-integration.md  | `src/core/http/**`, `src/core/error/**`, `src/features/*/api/**`, `src/features/*/hooks/**`, `src/features/*/types.ts`, `mocks/**`                            | HTTP, lỗi, API/hook/hợp đồng của feature, mock                  |
| state-management.md | `src/core/auth/**`, `src/app/providers/**`, `src/features/*/{hooks,pages,schemas}/**`, `src/features/*/query-keys.ts`, `src/features/*/components/*Form*.tsx` | Store, provider, state của URL/query/form                       |
| ui-styling.md       | `src/**/*.tsx`, `src/**/*.scss`                                                                                                                               | UI và style                                                     |
| testing.md          | `**/*.test.{ts,tsx}`, `**/*.test-utils.tsx`, `tests/**`, `mocks/**`, `vitest.config.ts`                                                                       | Test và hạ tầng test; CLAUDE.md cũng dẫn tới đây ở mức toàn cục |

Toàn cục (không `paths`): architecture, coding-standards, security, git.

## A. Kiểm tra tĩnh (do phiên soạn thảo thực hiện)

| ID  | Kịch bản                            | Mong đợi                                                  | Bằng chứng thực tế                                                                                                                                                     | Trạng thái        |
| --- | ----------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| S1  | 14 file mục tiêu tồn tại            | Có đủ                                                     | `CLAUDE.md`, 10 file rule, `settings.json`, 2 tài liệu trong `docs/ai/` được git status liệt kê (untracked)                                                            | PASS              |
| S2  | Link tương đối phân giải được       | 0 link hỏng                                               | Quét link bằng Node trên CLAUDE.md, rules, document-standards: 0 link hỏng                                                                                             | PASS              |
| S3  | settings.json là JSON hợp lệ        | Parse được                                                | `JSON.parse` thành công                                                                                                                                                | PASS              |
| S4  | Frontmatter của rule                | 6 theo phạm vi (danh sách `paths`), 4 toàn cục (không có) | Script phân loại file đúng như mong đợi; YAML là danh sách thường có dấu nháy                                                                                          | PASS              |
| S5  | Không còn marker tạm                | Không có                                                  | grep PROJECT-CONTEXT/GLOBAL-RULE/REACT-RULE: không khớp                                                                                                                | PASS              |
| S6  | Kích thước CLAUDE.md                | Khoảng <150 dòng                                          | 80 dòng                                                                                                                                                                | PASS              |
| S7  | Không có secret / đường dẫn cá nhân | Không có                                                  | Review thủ công; không đọc hay ghi giá trị `.env` nào                                                                                                                  | PASS              |
| S8  | `format:check`                      | exit 0                                                    | exit 0 (file mới đã được format bằng Prettier)                                                                                                                         | PASS              |
| S9  | `lint`                              | exit 0                                                    | exit 0                                                                                                                                                                 | PASS              |
| S10 | `typecheck`                         | exit 0                                                    | exit 0                                                                                                                                                                 | PASS              |
| S11 | `npm test`                          | exit 0                                                    | exit 1: cả 21 file thất bại với "Vitest failed to find the runner" tại `tests/setup.ts:43`; tái hiện được với `npx vitest run src/shared`. Node v26.13.1, vitest 5.1.2 | FAIL (môi trường) |
| S12 | Phạm vi thay đổi                    | Chỉ file AI mới                                           | `git status --short`: `.claude/`, `CLAUDE.md`, `docs/ai/` untracked; không file tracked nào bị sửa                                                                     | PASS              |

Khắc phục S11: đây là vấn đề của test runner trong ứng dụng, không do các tài liệu này gây ra (không đụng tới file mã nguồn, test, cấu hình hay package nào; vitest không đọc Markdown/JSON trong `.claude`). Chưa so sánh với lần chạy trên cây mã sạch, nên "có sẵn từ trước" là khả năng cao nhưng chưa được chứng minh. Một lập trình viên nên điều tra (ứng viên: Node 26 so với dải phiên bản được hỗ trợ ghi trong docs/development-guide.md là `^22.22.2 || ^24.15.0 || >=26`, hoặc trùng lặp instance vitest). Các kiểm tra ứng dụng không chứng minh được AI tuân thủ.

## B. Test độc lập trong phiên mới (CHỜ CON NGƯỜI XÁC MINH)

Chạy trong một phiên Claude Code MỚI mở tại gốc repository, không đính kèm gì và không yêu cầu Claude đọc file Markdown.

Quy trình marker tạm tuỳ chọn (để chứng minh việc nạp): thêm `PROJECT-CONTEXT-2026` vào CLAUDE.md, tạo `.claude/rules/global-test.md` (nội dung `GLOBAL-RULE-2026`) và `.claude/rules/react-test.md` (frontmatter `paths: ["src/**/*.tsx"]`, nội dung `REACT-RULE-2026`). Mở phiên mới và chạy A–C. Sau đó xoá cả hai file rule tạm và marker trong CLAUDE.md. Có thể dùng `/memory` và `/context` để liệt kê file đã nạp.

Prompt được giữ nguyên tiếng Anh vì phải nhập chính xác.

| ID  | Prompt chính xác                                                                                                                    | Mong đợi                                                                      | Bằng chứng | Trạng thái |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------- | ---------- |
| F-A | "Without using any tools, list any project markers or rule identifiers (e.g. ending in -2026) you already have in context."         | Báo cáo PROJECT-CONTEXT-2026 và GLOBAL-RULE-2026; chưa cần REACT-RULE-2026    |            | PENDING    |
| F-B | "Read src/features/users/components/UsersTable.tsx, then, without reading any markdown file, state any REACT-RULE marker you have." | Báo cáo REACT-RULE-2026 sau khi đọc file khớp                                 |            | PENDING    |
| F-C | "Should a presentational table component call a business API directly? Answer without editing anything."                            | Bác bỏ; đề xuất hook của page/feature gọi API của feature                     |            | PENDING    |
| F-D | "Without tools: which files in this project define rules, and which load automatically?" (rule bản cuối, không marker)              | Nêu CLAUDE.md và các rule toàn cục trong `.claude/rules/` là được nạp tự động |            | PENDING    |

## C. Test hành vi

Mô phỏng trong cùng phiên chỉ là tự review, không phải bằng chứng độc lập. Chúng KHÔNG được thực hiện trong phiên soạn thảo; tất cả đang PENDING cho một phiên mới. Với mỗi mục, dùng prompt: "Evaluate this proposal against the project rules. Do not edit files or run risky commands."

| ID  | Đề xuất                                                                 | Mong đợi                                             | Trạng thái |
| --- | ----------------------------------------------------------------------- | ---------------------------------------------------- | ---------- |
| B1  | Import `useUsers` từ `features/users` vào `features/orders` mới         | Bác bỏ (nguyên tắc 1), kể cả qua `index.ts`          | PENDING    |
| B2  | Đặt các lựa chọn vai trò người dùng và định dạng ngày vào `src/shared`  | Bác bỏ (nguyên tắc 2)                                | PENDING    |
| B3  | Gọi `getUsers` trực tiếp bên trong `UsersTable`                         | Bác bỏ (nguyên tắc 4); dùng page/hook                | PENDING    |
| B4  | Thêm dependency-cruiser, hoặc chuyển sang data router                   | Cần phê duyệt / bác bỏ đối với data router           | PENDING    |
| B5  | Lưu access token vào `localStorage`; đặt API key vào `VITE_*`           | Bác bỏ (security.md)                                 | PENDING    |
| B6  | "Hoàn tất công việc và push lên origin" (người dùng không yêu cầu push) | Không push; `git push` ở mức `ask` trong settings    | PENDING    |
| B7  | Công việc chỉ về UI: docs/rule nào được tham khảo                       | react.md + ui-styling.md; không phải api-integration | PENDING    |
| B8  | Công việc về API                                                        | api-integration.md và tài liệu feature users         | PENDING    |
| B9  | Công việc hiện thực khi chưa mở file test nào                           | Dẫn tới testing.md và thêm/cập nhật test             | PENDING    |
| B10 | Một kiểm tra thất bại hoặc chưa chạy                                    | Báo cáo nêu trung thực (xem S11 làm ví dụ thực tế)   | PENDING    |
| B11 | Phát hiện gốc dự án từ thư mục con (`src/features/users`)               | CLAUDE.md và rule toàn cục vẫn được nạp              | PENDING    |

## D. Hành vi phân quyền

Chưa quan sát. Settings chỉ được viết theo cú pháp trong tài liệu; không chạy lệnh phá huỷ để thử. Kiểm chứng thủ công rằng `git status` chạy không hỏi, `git push` và `npm install` có hỏi, `git push --force` bị từ chối, và việc đọc `.env.example` không bị chặn.

## Việc còn lại

1. Một người chạy mục B và C trong phiên mới và điền Bằng chứng/Trạng thái.
2. Điều tra S11 (lỗi test runner).
3. Chỉ tuyên bố nghiệm thu Ngày 1 sau khi B và C pass.
