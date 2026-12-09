# Hướng dẫn sử dụng tài sản AI cho lập trình viên

Cách dùng Claude Code trong repository này. Đối tượng: lập trình viên đã clone repo.

## Điều kiện tiên quyết

- Tài khoản Claude Code đã được phê duyệt và extension Claude Code trong VS Code (CLI trên terminal có thể chưa được cài; đừng mặc định là đã có).
- Có quyền truy cập repository và đã chạy `npm ci` (xem [development-guide.md](../development-guide.md)).
- Mở **thư mục gốc của repository** (thư mục chứa `CLAUDE.md` và `package.json`) trong VS Code, rồi bắt đầu một phiên Claude Code.

## Cái gì được nạp khi nào

| Tài sản                                    | Thời điểm                                            |
| ------------------------------------------ | ---------------------------------------------------- |
| `CLAUDE.md`, rule toàn cục (không `paths`) | Tự động khi bắt đầu phiên                            |
| Rule theo đường dẫn (có `paths`)           | Khi Claude đọc/sửa một file khớp                     |
| Tên và mô tả skill                         | Được liệt kê để khám phá; phần thân nạp khi được gọi |
| `docs/**`, workflow, template              | Khi cần, lúc Claude đọc chúng                        |

File đã commit không cần đính kèm thủ công. Chỉ dẫn là hướng dẫn, không phải cưỡng chế cứng; lập trình viên chịu trách nhiệm review mọi diff.

## Hộp thoại xin quyền

`.claude/settings.json` cho phép các lệnh đọc/kiểm chứng an toàn (`git status/diff/log`, lint, typecheck, kiểm tra format, test). Thao tác ghi của git và thay đổi dependency sẽ hỏi trước; force-push và đọc file chứa secret bị từ chối. Đọc kỹ từng hộp thoại; không bao giờ chấp thuận điều bạn không chủ ý. Ghi đè cá nhân đặt trong `.claude/settings.local.json` hoặc cài đặt người dùng; không bao giờ commit cài đặt cục bộ hay secret.

## Skills (gọi tường minh)

Không đảm bảo skill được chọn qua ngôn ngữ tự nhiên; hãy gõ lệnh slash.

```text
/architecture-research So sánh việc giữ server state trong TanStack Query với việc chuyển sang Zustand. Tiêu chí: an toàn session, chi phí kiểm thử. Không migration.
/feature-development Chỉ lập kế hoạch. Dùng docs/ai/templates/feature-task.md đã điền bên dưới: <dán template đã điền>
/bug-investigation Chỉ điều tra: sau khi xoá mục cuối cùng của một trang, danh sách trông như dữ liệu cũ. Tái hiện: <các bước>
/code-review Review các thay đổi unstaged và staged của tôi.
/test-development Thêm test hồi quy cho <hành vi>, tái sử dụng tests/render-with-providers.tsx.
/documentation Cập nhật docs/development-guide.md cho biến env mới; chỉ sửa tài liệu.
```

Ví dụ dùng template feature: sao chép [feature-task.md](templates/feature-task.md), điền các trường bắt buộc, rồi dán sau `/feature-development`. Các template khác: [bug-task](templates/bug-task.md), [research-task](templates/research-task.md), [implementation-report](templates/implementation-report.md). Các workflow đằng sau skill: [workflows/](workflows/).

## Chế độ chỉ lập kế hoạch và chỉ đọc

Nêu chế độ trong prompt: "chỉ lập kế hoạch", "chỉ đọc", "không sửa file". Skill mặc định ở chế độ chỉ lập kế hoạch / chỉ đọc / chỉ điều tra, ngoại trừ `/test-development` (test) và `/documentation` (tài liệu). Cho phép sửa một cách tường minh ("hãy hiện thực").

## Khi nào cần phê duyệt

Thay đổi kiến trúc, dependency mới, thay đổi hợp đồng API, thay đổi auth/bảo mật, phối hợp liên feature, thao tác phá huỷ hoặc ra bên ngoài, mọi thao tác ghi của git. Claude phải dừng lại và hỏi.

## Review và kiểm chứng

1. `git status` và `git diff` (và `--staged`); đọc mọi thay đổi.
2. Chạy `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`.
3. Kiểm tra kiến trúc thủ công theo [quy tắc kiến trúc](../../.claude/rules/architecture.md); không công cụ nào cưỡng chế ranh giới tầng.
4. Tự commit; Claude không bao giờ commit hay push khi không được yêu cầu.

## Công việc dài, nén ngữ cảnh, phiên mới

Nén ngữ cảnh giữ lại bản tóm tắt; hãy yêu cầu Claude đọc lại skill/workflow liên quan và nhắc lại phạm vi, quyết định, file đã đổi, kiểm tra còn tồn đọng. Với phiên mới, dán bản tóm tắt và công việc.

## Xử lý sự cố

- Thiếu skill trong danh sách `/`: xác nhận thư mục `.claude/skills/<name>/SKILL.md` (chữ hoa), frontmatter hợp lệ, đúng thư mục gốc trong VS Code, rồi khởi động lại phiên.
- Rule không được áp dụng: `/memory` liệt kê file memory/rule đã nạp; `/context` cho thấy mức sử dụng ngữ cảnh (kiểm tra xem phiên bản Claude Code của bạn có hỗ trợ không). Rule theo phạm vi chỉ xuất hiện sau khi một file khớp được đọc.
- Hành vi lạ: trong một phiên mới, hỏi "CLAUDE.md và rule nào đang được nạp?".

## Bảo trì

- Khi stack hoặc kiến trúc thay đổi, sửa rule/doc chuẩn trước; skill trỏ tới chúng.
- Review xung đột theo [document-standards.md](document-standards.md); kiểm chứng trong phiên mới; quản lý phiên bản qua Git (con người commit).
- Tái sử dụng cho dự án khác: điều chỉnh `CLAUDE.md`, các rule đặc thù stack và phần định tuyến; không sao chép các giả định riêng của Users.
