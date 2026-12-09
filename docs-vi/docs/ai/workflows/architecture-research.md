# Workflow: Nghiên cứu kiến trúc

## Mục đích

Đi đến một đề xuất có ghi chép, dựa trên bằng chứng cho một quyết định kỹ thuật. Chỉ đọc. Được dùng bởi `/architecture-research`.

## Điều kiện bắt đầu

Một phát biểu vấn đề; ràng buộc và tiêu chí nếu đã biết (xem [research-task](../templates/research-task.md)).

## Ngữ cảnh bắt buộc

[quy tắc kiến trúc](../../../.claude/rules/architecture.md), [docs/architecture.md](../../architecture.md), `package.json` và phần mã hiện đang giải quyết vấn đề.

## Các giai đoạn

| #   | Giai đoạn       | Hành động                                                                                                                                                          | Bằng chứng mong đợi                 |
| --- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| 1   | Tiêu chí        | Chốt tiêu chí đánh giá: tuân thủ ranh giới, độ phức tạp, khả năng bảo trì, hiệu năng, bảo mật, kiểm thử, chi phí migration và dependency.                          | Danh sách tiêu chí                  |
| 2   | Hiện trạng      | Tìm cách repository đang giải quyết vấn đề hiện nay.                                                                                                               | Tham chiếu `file:line`              |
| 3   | Phương án       | Liệt kê ít nhất hai lựa chọn khả thi khi có ý nghĩa, gồm cả không thay đổi.                                                                                        | Danh sách lựa chọn                  |
| 4   | Bằng chứng      | Thu thập sự kiện từ mã/tài liệu; nguồn bên ngoài chỉ khi có và được phép (tài liệu chính thức; trích dẫn URL, phiên bản, ngày), nếu không thì ghi chưa kiểm chứng. | Bảng sự thật / giả định / chưa biết |
| 5   | Đánh đổi        | Chấm từng lựa chọn theo tiêu chí; ghi chú tầng bị ảnh hưởng và rủi ro.                                                                                             | Bảng so sánh                        |
| 6   | Đề xuất         | Đề xuất một lựa chọn, liệt kê phương án bị loại kèm lý do, đưa ra kế hoạch kiểm chứng.                                                                             | Đề xuất                             |
| 7   | Cổng quyết định | Nêu các phê duyệt cần từ con người (kiến trúc, dependency, API, auth). Không cài đặt hay sửa mã.                                                                   | Yêu cầu phê duyệt                   |

## Điều kiện kết thúc

Đề xuất kèm đánh đổi, phương án bị loại, tầng bị ảnh hưởng, rủi ro, kế hoạch kiểm chứng và phê duyệt cần có; sự thật, giả định và điều chưa biết được tách bạch.

## Hướng xử lý thất bại

Bằng chứng không đủ: báo cáo điều chưa biết thay vì đề xuất. Sau khi nén ngữ cảnh: đọc lại tiêu chí và các kết luận đã có.

## Định dạng báo cáo

Các mục theo thứ tự: Câu hỏi, Sự thật đã kiểm chứng, Giả định, Điều chưa biết, Lựa chọn và đánh đổi, Đề xuất, Phương án bị loại, Tầng bị ảnh hưởng, Rủi ro, Kế hoạch kiểm chứng, Phê duyệt cần có.
