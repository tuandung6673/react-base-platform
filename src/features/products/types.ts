export const PRODUCT_STATUSES = ['active', 'inactive'] as const;
export const PRODUCT_SORT_FIELDS = ['name', 'code', 'price', 'createdAt', 'updatedAt'] as const;
export const PRODUCT_PAGE_SIZES = [10, 20, 50] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];
export type ProductPageSize = (typeof PRODUCT_PAGE_SIZES)[number];
export type SortOrder = 'asc' | 'desc';

export interface Product {
  id: string;
  name: string;
  code: string;
  price: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsQueryParams {
  page: number;
  pageSize: ProductPageSize;
  search?: string;
  status?: ProductStatus;
  sortBy: ProductSortField;
  sortOrder: SortOrder;
}

export interface ProductsResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export type CreateProductRequest = Pick<Product, 'name' | 'code' | 'price' | 'status'>;

export type UpdateProductRequest = CreateProductRequest;
