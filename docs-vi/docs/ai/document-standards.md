# Tiêu chuẩn tài liệu AI

## Mục đích và đối tượng

Định nghĩa cách viết và bảo trì các tài sản dành cho AI để Claude Code và lập trình viên nhận được hướng dẫn nhất quán, ít nhiễu. Đối tượng: lập trình viên và reviewer chỉnh sửa `CLAUDE.md`, `.claude/` và `docs/ai/`.

## Từ khoá quy phạm

- **MUST / MUST NOT**: bắt buộc; vi phạm sẽ chặn review.
- **SHOULD**: mặc định; làm khác cần nêu ngắn gọn lý do.
- **MAY**: tuỳ chọn.

Phát biểu MUST có thể hành động và kiểm tra được (reviewer có thể đối chiếu với diff). Ngoại lệ MUST được ghi ngay cạnh quy tắc và cần chủ sở hữu file phê duyệt (xem phần Review).

## Loại tài liệu và nguồn sự thật

| Loại              | Vị trí                              | Vai trò                              | Được nạp                         |
| ----------------- | ----------------------------------- | ------------------------------------ | -------------------------------- |
| Bản đồ dự án      | `CLAUDE.md`                         | Điều hướng ngắn gọn, quy trình, lệnh | Tự động khi khởi động            |
| Rule toàn cục     | `.claude/rules/*.md`, không `paths` | Quy phạm, áp dụng cho mọi công việc  | Tự động khi khởi động            |
| Rule theo phạm vi | `.claude/rules/*.md`, có `paths`    | Quy phạm cho các file khớp           | Khi Claude đọc/sửa một file khớp |
| Cài đặt           | `.claude/settings.json`             | Quyền ở cấp công cụ                  | Tự động                          |
| Tài liệu dự án    | `docs/*.md`                         | Giải thích thiết kế chi tiết         | Khi cần                          |
| Tài liệu AI       | `docs/ai/*.md`                      | Tiêu chuẩn và hồ sơ kiểm chứng       | Khi cần                          |
| Skill             | `.claude/skills/<name>/SKILL.md`    | Quy trình có thể gọi                 | Khi được gọi                     |

Thứ tự ưu tiên: rule là quy phạm; tài liệu dự án giải thích thiết kế; mã nguồn và test cho thấy hành vi hiện tại. Nếu chúng mâu thuẫn, báo cáo sự sai lệch và hỏi chủ sở hữu; không âm thầm viết lại bất kỳ bên nào.

Ngày 2 đã thêm skill của dự án dưới `.claude/skills/`, workflow dưới `docs/ai/workflows/` và template dưới `docs/ai/templates/`. Việc chúng được phát hiện lúc runtime chỉ được coi là đã kiểm chứng ở những chỗ [validation-day2.md](validation-day2.md) ghi lại bằng chứng quan sát được.

## Quy ước soạn thảo

- Ngôn ngữ: tiếng Anh kỹ thuật ngắn gọn cho tài sản AI. (Các `docs/*.md` hiện có viết tiếng Việt; giữ nguyên ngôn ngữ khi sửa.)
- Tên file chính xác: `CLAUDE.md`, `SKILL.md` (chữ hoa). Tài liệu khác: `kebab-case.md`.
- Tiêu đề: một tiêu đề `#`, sau đó `##`/`###` theo thứ tự; không nhảy cấp.
- Tham chiếu: link Markdown tương đối tính từ vị trí của chính file (ví dụ `../../docs/architecture.md`). Mọi đích link MUST tồn tại.
- Tiết lộ dần: `CLAUDE.md` định tuyến; rule nêu ràng buộc; docs giải thích. Không dùng `@imports` hàng loạt (import không giảm chi phí ngữ cảnh).
- Không nhân bản nội dung chính sách: phát biểu quy tắc một lần, nơi khác thì link tới. Cho phép tham chiếu chéo ngắn tới một quy tắc quan trọng.
- MUST NOT chứa secret, token, đường dẫn cá nhân hay cấu hình riêng của máy.
- MUST NOT chứa bằng chứng bịa đặt; hồ sơ kiểm chứng chỉ ghi PASS khi có bằng chứng quan sát được.
- Ví dụ SHOULD ngắn và lấy từ đường dẫn thật trong repository.
- `CLAUDE.md` SHOULD dưới khoảng 150 dòng; rule SHOULD giữ ngắn gọn. Ngoài ra không có yêu cầu độ dài cố định.

## Frontmatter và phạm vi đường dẫn

- Rule toàn cục không có frontmatter.
- Rule theo phạm vi dùng `paths` dạng YAML (danh sách glob đặt trong dấu nháy, tính từ gốc repository):

```yaml
---
paths:
  - 'src/**/*.tsx'
---
```

- Glob MUST khớp file thật (kiểm chứng bằng danh sách file). Tránh phạm vi hẹp đến mức bỏ sót test, hook hay cấu hình.
- Ràng buộc xuyên suốt quan trọng MUST nằm trong rule toàn cục, không chỉ trong rule theo phạm vi.

## Template cho rule

```markdown
# Quy tắc <Tên>

## Mục đích

## Phạm vi (ghi "Toàn cục" hoặc các glob trong frontmatter và lý do)

## Quy tắc bắt buộc

## Checklist kiểm chứng (ngắn gọn, kiểm tra được)

## Tham chiếu (link tương đối đã kiểm chứng)
```

## Chuẩn cho skill

- Vị trí: `.claude/skills/<name>/SKILL.md` (`SKILL.md` viết hoa; `<name>` dạng kebab-case và bằng `name` trong frontmatter).
- Frontmatter: `name` và `description` ngắn gọn nêu khi nào dùng và khi nào không. Metadata khác (ví dụ `disable-model-invocation`, `allowed-tools`) chỉ thêm nếu đã kiểm chứng cho môi trường và được giải thích trong skill; hiện chưa dùng cái nào.
- Các mục trong phần thân: Mục tiêu, Khi nào dùng (và khi nào không), Đầu vào, Ngữ cảnh bắt buộc, Quy trình (hoặc link workflow), Cổng phê duyệt, Kiểm tra chất lượng, Đầu ra, Xử lý khi thất bại. Ưu tiên dưới 150 dòng.
- Skill là một quy trình: nó trỏ tới rule và workflow thay vì sao chép. Ghi rõ đường dẫn tính từ gốc repository. Tách chế độ chỉ đọc khỏi chế độ hiện thực đã được cho phép.
- Skill và rule là chỉ dẫn, không phải bảo đảm tuân thủ. Gọi tường minh `/skill-name` là cách được hỗ trợ; không đảm bảo tự động được chọn.

## Chuẩn cho workflow

Workflow nằm trong `docs/ai/workflows/*.md` và là Markdown thông thường, không phải pipeline thực thi được. Các mục bắt buộc: Mục đích, Điều kiện bắt đầu, Ngữ cảnh bắt buộc, Các giai đoạn (mỗi giai đoạn có hành động và bằng chứng mong đợi), Cổng quyết định, Điều kiện kết thúc, Hướng xử lý thất bại, Định dạng báo cáo. Skill link tới workflow của nó thay vì nhân bản.

## Template

Template công việc và báo cáo nằm trong `docs/ai/templates/`. Đánh dấu trường bắt buộc và tuỳ chọn; ví dụ chỉ mang tính minh hoạ, không chứa secret hay dữ liệu thật, và không phải rule toàn cục.

## Khi nào cần cập nhật

Cập nhật tài sản bị ảnh hưởng ngay trong cùng thay đổi khi: stack hoặc phiên bản major của dependency thay đổi; kiến trúc, phân tầng hoặc API công khai thay đổi; script trong `package.json` thay đổi; xuất hiện loại feature hoặc mẫu test mới; một rule bị vi phạm nhiều lần hoặc phát hiện là sai; cú pháp cài đặt/rule của Claude Code thay đổi.

## Review và xử lý xung đột

- Thay đổi trong `.claude/` và `docs/ai/` được review như mã; một chủ sở hữu là con người (maintainer của repository) phê duyệt.
- Thay đổi rule về bảo mật, git hoặc permission cần maintainer phê duyệt rõ ràng.
- Khi các tài sản xung đột: dừng lại, ghi nhận sai lệch, hỏi chủ sở hữu. Mục có độ ưu tiên thấp hơn chỉ được sửa sau quyết định đó.

## Cấu hình và quyền

`.claude/settings.json` dùng nguyên tắc đặc quyền tối thiểu: cho phép các lệnh đọc/kiểm chứng trong phạm vi hẹp; `ask` cho thao tác ghi của git và thay đổi dependency; `deny` force-push và đọc file chứa secret. Không bao giờ dùng `Bash(*)` rộng hay chế độ bỏ qua quyền.

Hạn chế: rule là hướng dẫn và permission là kiểm soát ở cấp công cụ; cả hai đều không phải bảo đảm an toàn tuyệt đối. Mẫu tham số Bash rất dễ bị lọt (ví dụ `git -C . push` có thể không khớp `git push *`); dùng sandbox hoặc hook nếu cần cưỡng chế cứng (giai đoạn này chưa thêm). Cài đặt được gộp giữa các phạm vi user/project/managed với deny > ask > allow, và chính sách managed được ưu tiên.
