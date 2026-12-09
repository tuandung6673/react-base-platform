# Bàn giao AI Asset v1.0

## Mục đích

Giúp lập trình viên clone repo, mở Claude Code trong VS Code và thực hiện các công việc kỹ thuật thường ngày (nghiên cứu, feature, lỗi, review, test, tài liệu) theo tiêu chuẩn nhất quán.

## Cấu trúc và quyền sở hữu

| Đường dẫn                          | Vai trò                                       | Chủ sở hữu (đề xuất)                           |
| ---------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| `CLAUDE.md`                        | Bản đồ dự án, quy trình, bản đồ skill         | Maintainer của repository                      |
| `.claude/rules/`                   | Rule quy phạm (4 toàn cục, 6 theo phạm vi)    | Maintainer; security/git cần phê duyệt rõ ràng |
| `.claude/settings.json`            | Quyền công cụ                                 | Maintainer                                     |
| `.claude/skills/`                  | Sáu skill (quy trình)                         | Maintainer                                     |
| `docs/ai/workflows/`, `templates/` | Workflow chi tiết, template công việc/báo cáo | Maintainer                                     |
| `docs/ai/*.md`                     | Tiêu chuẩn, hướng dẫn, hồ sơ kiểm chứng       | Maintainer                                     |

## Cách gọi

Xem [developer-guide.md](developer-guide.md): `/architecture-research`, `/feature-development`, `/bug-investigation`, `/code-review`, `/test-development`, `/documentation`.

## Cách mở rộng

Thêm `.claude/skills/<name>/SKILL.md` theo [document-standards.md](document-standards.md#chuẩn-cho-skill); đưa quy trình dài vào một workflow; cập nhật bản đồ skill trong `CLAUDE.md`; kiểm chứng trong một phiên mới.

## Hạn chế

- Rule và skill là chỉ dẫn; kiến trúc được review thủ công, không có package cưỡng chế.
- Kiểm chứng runtime còn chờ ([validation-day1.md](validation-day1.md), [validation-day2.md](validation-day2.md)).
- `npm test` hiện đang thất bại trong môi trường soạn thảo (lỗi runner của Vitest).
- Tài liệu dưới `docs/` ngoài `docs/ai/` viết tiếng Việt; tài sản AI viết tiếng Anh.

## Kịch bản demo (10–15 phút)

1. Ngữ cảnh (2 phút): cho xem `CLAUDE.md` và `/memory`.
2. Gọi skill (2 phút): `/feature-development` với ví dụ Products, chỉ lập kế hoạch.
3. Kế hoạch (3 phút): trình bày phân chia theo tầng và phân bổ state.
4. Kịch bản phản ví dụ (2 phút): yêu cầu Products import phần nội bộ của Users; cho thấy sự từ chối và phương án thay thế.
5. Review (2 phút): `/code-review` trên diff hiện tại.
6. Kiểm chứng (2 phút): chạy `npm run lint`, `typecheck`; cho thấy việc báo cáo trung thực khi `npm test` thất bại.
7. Onboarding (2 phút): [developer-guide.md](developer-guide.md).

## Checklist phê duyệt của con người

- [ ] Các test phiên mới của Ngày 1 pass
- [ ] Đã quan sát ma trận runtime R0–R8 của Ngày 2
- [ ] Đã giải quyết trùng tên `/code-review`
- [ ] Đã điều tra lỗi `npm test`
- [ ] Đã review quyền trong `.claude/settings.json`
- [ ] Đã quyết định có gitignore `.claude/settings.local.json` hay không
- [ ] Reviewer đọc diff và commit (chưa có gì được commit)
