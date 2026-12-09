# Template công việc sửa lỗi

Các trường **(bắt buộc)** phải được điền. Che token và dữ liệu cá nhân.

## Hành vi thực tế (bắt buộc)

<Điều gì đang xảy ra.>

## Hành vi mong đợi (bắt buộc)

<Điều gì nên xảy ra.>

## Các bước tái hiện (bắt buộc)

1. <Bước>

## Môi trường

<Trình duyệt, chế độ (dev/mock/test), commit hoặc nhánh.>

## Bằng chứng

<Nội dung lỗi, tên test thất bại, ảnh chụp màn hình; đã che thông tin nhạy cảm.>

## Tần suất

<Luôn luôn / lúc được lúc không / một lần.>

## Tác động

<Ai hoặc cái gì bị ảnh hưởng.>

## Phạm vi

<Khu vực mã nghi ngờ; những gì không được thay đổi.>

## Nghiệm thu (bắt buộc)

<Làm sao biết đã sửa xong, gồm cả test hồi quy.>

## Chế độ (bắt buộc)

chỉ điều tra | được phép sửa

## Ví dụ (chỉ mang tính minh hoạ)

Thực tế: sau khi xoá mục duy nhất ở trang 3 của một danh sách, trang hiển thị bảng rỗng. Mong đợi: danh sách quay về trang hợp lệ cuối cùng. Các bước: mở trang 3 của danh sách, xoá mục duy nhất, quan sát. Môi trường: dev với backend mock. Tần suất: luôn luôn. Nghiệm thu: test hồi quy cho việc chỉnh trang sau khi xoá. Chế độ: chỉ điều tra.
