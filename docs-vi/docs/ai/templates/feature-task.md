# Template công việc phát triển feature

Các trường đánh dấu **(bắt buộc)** phải được điền; các trường khác tuỳ chọn. Thay thế các `<placeholder>`. Không đưa vào secret hay dữ liệu khách hàng thật.

## Mục tiêu (bắt buộc)

<Kết quả mong muốn trong một câu.>

## Bối cảnh nghiệp vụ

<Vì sao cần việc này.>

## Phạm vi (bắt buộc)

- <Hạng mục trong phạm vi>

## Ngoài phạm vi (bắt buộc)

- <Hạng mục bị loại trừ rõ ràng>

## Tiêu chí nghiệm thu (bắt buộc)

1. <Phát biểu kiểm thử được>

## Hợp đồng API (bắt buộc nếu có dữ liệu từ xa)

<Endpoint, cấu trúc request/response, lỗi, auth. Đánh dấu "minh hoạ / chưa xác nhận" nếu chưa thống nhất với backend.>

## Trạng thái UI và kỳ vọng

<Loading, lỗi, rỗng, thành công; lọc/sắp xếp/phân trang; ghi chú về responsive/khả năng truy cập.>

## Ràng buộc

<Kiến trúc, dependency, thời hạn.>

## Kỳ vọng về test

<Cấp độ và các kịch bản chính, gồm trường hợp lỗi và session.>

## Cần phê duyệt

<Bất cứ gì cần con người phê duyệt: dependency, API, auth, kiến trúc.>

## Chế độ (bắt buộc)

chỉ lập kế hoạch | được phép hiện thực

## Ví dụ (chỉ mang tính minh hoạ)

Mục tiêu: liệt kê, tìm kiếm, tạo, sửa và xoá sản phẩm (feature giả định). Phạm vi: danh sách có tìm kiếm và phân trang; form tạo/sửa; xoá có xác nhận. Ngoài phạm vi: tải ảnh lên. Nghiệm thu: 1) danh sách hiển thị trạng thái loading, lỗi và rỗng; 2) tìm kiếm được debounce và phản ánh lên URL; 3) khi tạo phải kiểm tra tên và giá. API (minh hoạ, chưa xác nhận): `GET /products?search&page&pageSize`, `POST /products`, `PUT /products/:id`, `DELETE /products/:id`. Chế độ: chỉ lập kế hoạch.
