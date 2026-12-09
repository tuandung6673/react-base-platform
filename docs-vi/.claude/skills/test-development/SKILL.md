---
name: test-development
description: Thêm hoặc cải thiện test tự động (unit, component hoặc tích hợp) cho hành vi hiện có hoặc mới bằng bộ Vitest, React Testing Library và MSW của dự án. Dùng khi công việc là về test; không dùng để hiện thực feature hay chẩn đoán lỗi mà không nhằm mục tiêu kiểm thử.
---

# test-development

Cách gọi: `/test-development <hành vi hoặc khu vực cần bao phủ>`

Đường dẫn tính từ gốc repository. Chỉ sửa file test và helper/mock của test khi cần; thay đổi mã production cần được phê duyệt.

## Mục tiêu

Thêm test tất định, tập trung vào hành vi, sẽ thất bại khi hành vi bị hỏng.

## Khi nào dùng

Dùng cho: test mới, test hồi quy, lấp khoảng trống bao phủ hành vi.
KHÔNG dùng cho: xây feature (`/feature-development`), tìm nguyên nhân gốc của lỗi (`/bug-investigation`).

## Đầu vào

Hành vi mục tiêu, mức rủi ro, module được test. Chỉ hỏi lại nếu hành vi chưa rõ.

## Ngữ cảnh bắt buộc

`.claude/rules/testing.md`, `docs/testing.md`, `tests/setup.ts`, `tests/render-with-providers.tsx`, `tests/msw-utils.ts`, `mocks/` và các test lân cận của đối tượng được test.

## Quy trình

1. Chọn cấp độ theo hành vi và rủi ro: unit (logic thuần/hook), component (props và callback, không có backend), tích hợp page (hook, API của feature, HTTP client thật, MSW).
2. Tái sử dụng `renderWithProviders`, `recordRequests`, handler và helper reset sẵn có; đặt `<Subject>.test.ts(x)` cạnh đối tượng.
3. Bao phủ tuỳ mức liên quan: thành công, lỗi, rỗng, loading, kiểm tra hợp lệ, huỷ request, cô lập session.
4. Dùng query theo khả năng truy cập, `userEvent`, `findBy*`/`waitFor`; không sleep tuỳ tiện hay snapshot DOM dễ vỡ; fixture tất định.
5. Chạy test đúng mục tiêu trước (`npx vitest run <path>`), sau đó `npm test` khi phù hợp.

## Cổng phê duyệt

Không bao giờ xoá assertion, skip/`.only` test, hoặc sửa mã production để test pass khi chưa được phê duyệt. Không thêm package (không có coverage provider). Không git add/commit/push.

## Đầu ra

Test đã thêm, các lệnh kèm kết quả (PASS/FAIL/NOT RUN), trường hợp chưa bao phủ, những gì cần thay đổi mã production.

## Xử lý khi thất bại

Nếu test mới thất bại, xác định test sai hay sản phẩm sai; báo cáo kèm bằng chứng, không né tránh.
