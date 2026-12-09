# Workflow: Phát triển feature

## Mục đích

Giao một feature hoặc phần mở rộng đáng kể bằng thay đổi nhỏ nhất mà vẫn giữ nguyên ranh giới tầng, quyền sở hữu state và an toàn session. Đây là hướng dẫn Markdown thông thường, không phải pipeline thực thi được. Được dùng bởi `/feature-development`.

## Điều kiện bắt đầu

- Một công việc có mục tiêu, phạm vi và tiêu chí nghiệm thu (xem [feature-task](../templates/feature-task.md)).
- Chế độ được nêu rõ: **chỉ lập kế hoạch** (mặc định) hoặc **được phép hiện thực**.

## Ngữ cảnh bắt buộc

[quy tắc kiến trúc](../../../.claude/rules/architecture.md), [quy tắc bảo mật](../../../.claude/rules/security.md), [docs/architecture.md](../../architecture.md); sau đó là các rule chuyên biệt mà công việc chạm tới và một feature tương tự làm mẫu tham khảo.

## Các giai đoạn

| #   | Giai đoạn               | Hành động                                                                                                                                                                                                                     | Bằng chứng mong đợi                                   |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Yêu cầu                 | Phát biểu lại mục tiêu, phạm vi, ngoài phạm vi; ánh xạ từng tiêu chí nghiệm thu thành một kết quả kiểm thử được.                                                                                                              | Bảng tiêu chí                                         |
| 2   | Ngữ cảnh đúng trọng tâm | Chỉ đọc rule/docs liên quan và một feature tương tự dưới `src/features/`.                                                                                                                                                     | Danh sách file đã đọc                                 |
| 3   | Phân chia theo tầng     | Quyết định cái gì nằm trong feature (api, hooks, components, pages, schemas, types, query keys, routes, `index.ts`), Core, Shared, App.                                                                                       | Bản đồ sở hữu/import; không có import feature→feature |
| 4   | Hợp đồng API            | Xác nhận endpoint và cấu trúc từ mô tả công việc hoặc tài liệu backend. Nếu chưa biết, đánh dấu "minh hoạ / cần xác nhận" và hỏi.                                                                                             | Nguồn hợp đồng hoặc câu hỏi còn mở                    |
| 5   | Kế hoạch state và UI    | Phân bổ state (cục bộ, Zustand, TanStack Query, RHF + Zod, URL); query key theo session và mutation được bảo vệ theo session; UI dùng props/callback; trạng thái loading/lỗi/rỗng/thành công; lọc/sắp xếp/phân trang khi cần. | Bảng state, danh sách trạng thái UI                   |
| 6   | Ảnh hưởng và kế hoạch   | Liệt kê file cần thêm/sửa, thứ tự công việc, test, tài liệu. Chọn kế hoạch nhỏ nhất; không trừu tượng hoá theo phỏng đoán.                                                                                                    | Kế hoạch có thứ tự                                    |
| 7   | Cổng phê duyệt          | Dừng chờ phê duyệt nếu: thay đổi kiến trúc, dependency, hợp đồng API, auth/bảo mật, phối hợp liên feature, thao tác phá huỷ/ra bên ngoài. Chế độ chỉ lập kế hoạch kết thúc tại đây.                                           | Phê duyệt được ghi lại hoặc dừng                      |
| 8   | Hiện thực               | (Chỉ khi được phép.) Thứ tự: types, schemas, API, query keys, hooks, component trình bày, page, route + `index.ts` công khai, ghép nối tại App.                                                                               | Danh sách file đã đổi                                 |
| 9   | Test                    | Thêm test theo [quy tắc kiểm thử](../../../.claude/rules/testing.md); chạy kiểm tra đúng mục tiêu rồi mở rộng.                                                                                                                | Lệnh và kết quả thật                                  |
| 10  | Tự review               | Kiểm tra lại sáu nguyên tắc, ma trận phụ thuộc, hooks, an toàn TS, bảo mật, khả năng truy cập.                                                                                                                                | Kết quả checklist                                     |
| 11  | Tài liệu                | Chỉ cập nhật tài liệu bị ảnh hưởng.                                                                                                                                                                                           | Tài liệu đã đổi                                       |
| 12  | Báo cáo                 | Điền [implementation-report](../templates/implementation-report.md).                                                                                                                                                          | Báo cáo                                               |

## Cổng quyết định

- Thiếu yêu cầu hoặc hợp đồng gây tắc nghẽn → hỏi; chỉ tiếp tục phần việc độc lập và an toàn.
- Cần dữ liệu từ feature khác → đề xuất ghép nối tại App hoặc một năng lực Shared sẵn có; không import liên feature.

## Điều kiện kết thúc

Mỗi tiêu chí nghiệm thu được đánh dấu PASS/FAIL/NOT RUN kèm bằng chứng; đã báo cáo các lệnh kiểm tra chất lượng; đã ghi lại phê duyệt; không stage hay commit gì.

## Hướng xử lý thất bại

- Kiểm tra thất bại: so với kết quả trước thay đổi (ví dụ chạy trên đường dẫn chưa đổi hoặc dẫn một thất bại trước đó) để gắn nhãn lỗi có sẵn hay hồi quy; không bao giờ bỏ qua hay làm yếu test.
- Phạm vi phình ra: dừng lại, báo cáo, xin phê duyệt.
- Ngữ cảnh bị nén: đọc lại workflow này, các rule và trạng thái công việc hiện tại; giữ lại quyết định, file đã đổi, kiểm tra còn tồn đọng và phê duyệt.

## Định dạng báo cáo

[implementation-report](../templates/implementation-report.md).
