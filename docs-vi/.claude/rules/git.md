# Quy tắc Git

## Mục đích

Thao tác an toàn với working tree. Được nạp cho mọi công việc.

## Phạm vi

Toàn cục. Không có frontmatter `paths`.

## Quy tắc bắt buộc

- Kiểm tra `git status` và `git diff` liên quan trước khi sửa; giữ nguyên các thay đổi sẵn có của người dùng.
- Giữ các chỉnh sửa trong phạm vi yêu cầu.
- MUST NOT commit, push, stage, reset, clean, stash, force-push hoặc chạy các lệnh git phá huỷ khác trừ khi người dùng yêu cầu rõ ràng.
- MUST NOT sửa Husky hook, `.lintstagedrc.json` hoặc file ignore để né các kiểm tra, và MUST NOT dùng `--no-verify`.
- Tuân theo quy ước hiện có của repository (kết thúc dòng LF theo `.gitattributes`).
- Báo cáo các file đã thay đổi, lệnh đã chạy và kết quả của chúng.

## Checklist kiểm chứng

- [ ] Đã xem `git status` trước và sau công việc.
- [ ] Không stage hay commit gì khi không được yêu cầu.
- [ ] Hook và file ignore không bị thay đổi.

## Tham chiếu

- [.gitattributes](../../.gitattributes), [.husky/pre-commit](../../.husky/pre-commit)
