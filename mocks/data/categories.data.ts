import type { Category, CategoryDetail } from '@/features/categories/schemas/category.schema';

export const categoriesData: Category[] = [
  { id: 'c1', code: 'watch', name: 'Watch', img: '', order: 1, status: 1, is_show_home: 1 },
  { id: 'c2', code: 'ipad', name: 'iPad', img: '', order: 2, status: 1, is_show_home: 0 },
];

export const categoryDetailsData: CategoryDetail[] = [
  { id: 'd1', category_id: 'c1', name: 'Apple Watch Series 10', product_count: 3, size: '42mm' },
  { id: 'd2', category_id: 'c2', name: 'iPad Air', product_count: 1, size: null },
];
