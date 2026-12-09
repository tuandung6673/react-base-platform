import { z } from 'zod';

// --- API responses. `products` and `product_count` are not editable here.
export const categorySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  img: z.string().nullish(),
  order: z.number().nullish(),
  status: z.number().nullish(),
  is_show_home: z.number().nullish(),
});

export const categoryDetailSchema = z.object({
  id: z.string(),
  category_id: z.string(),
  name: z.string(),
  product_count: z.number().nullish(),
  size: z.string().nullish(),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryDetail = z.infer<typeof categoryDetailSchema>;

// --- Forms. Flags are 1/0 in the API and checkboxes in the UI.
export const categoryFormSchema = z.object({
  code: z.string().trim().min(1, 'Vui lòng nhập mã loại.'),
  name: z.string().trim().min(1, 'Vui lòng nhập tên loại.'),
  img: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
      'Đường dẫn ảnh phải bắt đầu bằng http(s).',
    ),
  order: z
    .number({ error: 'Vui lòng nhập thứ tự.' })
    .int('Thứ tự phải là số nguyên.')
    .min(0, 'Thứ tự không được âm.'),
  isVisible: z.boolean(),
  isShowHome: z.boolean(),
});

export const categoryDetailFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên loại chi tiết.'),
  size: z.string().trim(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type CategoryDetailFormValues = z.infer<typeof categoryDetailFormSchema>;
