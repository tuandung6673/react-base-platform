# Đăng nhập và check quyền

- Đây là trang quản trị dành cho admin, router là /admin, để vào được đây thì phải đã login, nếu chưa login thì phải điều hướng về route /login bằng một lớp Protect, lớp Protect này check bằng token đăng nhập và quyền, khi đăng nhập thì có 2 quyền là admin và customer, nếu là admin thì mới cho qua protect, ko thì từ chối cho vào admin và điều hướng về trang chủ
- tất cả màn hình trong route /admin đều trong protect hết
- api login https://taoone.vn/api/Login/PostLogin và body gồm {username, password}

# Màn hình loại

- ví dụ như là watch, airpod, ipad, macbook
- api get loại https://taoone.vn/api/Category/GetCategoryList?filter=
  response là
  {
  "statusCode": 200,
  "message": null,
  "status": "success",
  "data": {
  "recordsTotal": 0,
  "recordsFiltered": 5,
  "data": [
  {
  "id": "",
  "code": "",
  "name": "",
  "img": "",
  "order": ,
  "status": ,
  "is_show_home": ,
  "products":
  }
  ]
  }
  }
- api get chi tiết loại https://taoone.vn/api/Category/GetCategoryDetail?id=
  response là
  {
  "statusCode": 200,
  "message": null,
  "status": "success",
  "data": {
  "id": "",
  "code": "",
  "name": "",
  "img": "",
  "order": ,
  "status": ,
  "is_show_home": ,
  "products":
  }
  }
- api post thêm/sửa loại https://taoone.vn/api/Category/PostCategory
  body là
  {
  "id": "",
  "code": "",
  "name": "",
  "img": "",
  "order": ,
  "status": ,
  "is_show_home":
  }
- api xoá loại https://taoone.vn/api/Category/DeleteCategory?id=
- Trong màn hình này gọi cả
- api GET loại chi tiết: https://taoone.vn/api/CategoryDetail/GetCategoryDetailList?category_code=&screen=admin
  response là
  {
  "statusCode": 200,
  "message": null,
  "status": "success",
  "data": {
  "recordsTotal": 0,
  "recordsFiltered": 26,
  "data": [
  {
  "id": "",
  "category_id": "",
  "name": "Airpod 4",
  "product_count": 1,
  "size": null
  }
  ]
  }
  }
- Thiết kế màn hình này là dạng bảng mà có open cha con mũi tên trỏ xuống để mở ra, vi dụ như trong Watch mở ra sẽ có các đời Series, category_id trong con sẽ là id của cha
- api GET chi tiết loại chi tiết:
  https://taoone.vn/api/CategoryDetail/GetCategoryDetailDetail?id=90ee9f32-6297-4c17-a794-366a6ee26aa9
  response là {
  "statusCode": 200,
  "message": null,
  "status": "success",
  "data": {
  "id": "90ee9f32-6297-4c17-a794-366a6ee26aa9",
  "category_id": "70d1bda9-4c0e-463d-b5a1-809ea639bb4c",
  "name": "Apple Watch SE 2021",
  "product_count": null,
  "size": "40mm/Nữ,44mm/Nam"
  }
  }
- api POST loại chi tiết https://taoone.vn/api/CategoryDetail/PostCategoryDetail
  body là {
  "id": "90ee9f32-6297-4c17-a794-366a6ee26aa9",
  "category_id": "70d1bda9-4c0e-463d-b5a1-809ea639bb4c",
  "name": "Apple Watch SE 2021",
  "size": "40mm/Nữ,44mm/Nam"
  }
- API DELETES loại chi tiết https://taoone.vn/api/CategoryDetail/DeleteCategoryDetail?id=
