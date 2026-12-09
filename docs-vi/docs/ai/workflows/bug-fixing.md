# Workflow: Sửa lỗi

## Mục đích

Tìm nguyên nhân gốc của hành vi bất thường bằng bằng chứng, rồi áp dụng hoặc đề xuất bản sửa tối thiểu kèm test hồi quy. Được dùng bởi `/bug-investigation`.

## Điều kiện bắt đầu

Đã mô tả hành vi thực tế so với mong đợi (xem [bug-task](../templates/bug-task.md)). Chế độ: **chỉ điều tra** (mặc định) hoặc **được phép sửa**.

## Ngữ cảnh bắt buộc

Mã nguồn và test liên quan, `git log`/`git diff` gần đây, [api-integration](../../../.claude/rules/api-integration.md), [state-management](../../../.claude/rules/state-management.md), [security](../../../.claude/rules/security.md), [testing](../../../.claude/rules/testing.md) tuỳ trường hợp. Che secret trong log.

## Các giai đoạn

| #   | Giai đoạn           | Hành động                                                                                                                        | Bằng chứng mong đợi                          |
| --- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1   | Tái hiện            | Chạy test sẵn có hoặc viết một test thất bại tối thiểu; nếu không được, ghi "chưa tái hiện được".                                | Lệnh + output thất bại, hoặc ghi chú rõ ràng |
| 2   | Thu thập bằng chứng | Đọc các luồng mã, thay đổi gần đây, luồng mạng/state; liệt kê giả thuyết.                                                        | Bảng giả thuyết kèm sự kiện ủng hộ/bác bỏ    |
| 3   | Nguyên nhân gốc     | Tách triệu chứng khỏi nguyên nhân; nêu độ tin cậy. Nếu chưa xác định được, nói rõ.                                               | Nguyên nhân kèm `file:line`                  |
| 4   | Đề xuất sửa         | Định nghĩa thay đổi tối thiểu, giữ nguyên hợp đồng, cơ chế huỷ request, ranh giới session.                                       | Mô tả diff đề xuất                           |
| 5   | Cổng phê duyệt      | Chế độ chỉ điều tra kết thúc tại đây. Dừng chờ phê duyệt nếu bản sửa chạm tới hợp đồng, auth/bảo mật, kiến trúc hoặc dependency. | Phê duyệt hoặc dừng                          |
| 6   | Sửa                 | (Chỉ khi được phép.) Áp dụng thay đổi tối thiểu.                                                                                 | File đã thay đổi                             |
| 7   | Hồi quy             | Thêm test thất bại trước và pass sau; chạy kiểm tra đúng mục tiêu rồi mở rộng.                                                   | Kết quả trước/sau                            |
| 8   | Báo cáo             | Nguyên nhân gốc, bản sửa, test, rủi ro còn lại.                                                                                  | Báo cáo                                      |

## Điều kiện kết thúc

Nguyên nhân gốc có bằng chứng (hoặc ghi rõ chưa xác định); test hồi quy đã được định nghĩa hoặc thêm; các kiểm tra được báo cáo trung thực; không stage hay commit gì.

## Hướng xử lý thất bại

- Không tái hiện được: báo cáo các điều kiện đã thử; yêu cầu thêm dữ liệu, không đoán bản sửa.
- Test khác thất bại: chỉ ra chúng có thất bại trước thay đổi hay không; không né tránh.
- Ngữ cảnh bị nén: đọc lại workflow này và trạng thái hiện tại; giữ lại giả thuyết, bằng chứng và file đã đổi.

## Định dạng báo cáo

[implementation-report](../templates/implementation-report.md), kèm một đoạn "Nguyên nhân gốc" trong phần Tóm tắt.
