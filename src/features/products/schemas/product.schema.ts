import { z } from 'zod';
import { PRODUCT_STATUSES } from '../types';

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters.')
    .max(150, 'Name must not exceed 150 characters.'),

  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'Code must contain at least 3 characters.')
    .max(30, 'Code must not exceed 30 characters.')
    .regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, 'Code may only contain letters, digits and hyphens.'),

  price: z
    .number({ error: 'Price is required.' })
    .int('Price must be a whole number.')
    .min(0, 'Price must not be negative.')
    .max(1_000_000_000, 'Price must not exceed 1,000,000,000.'),

  status: z.enum(PRODUCT_STATUSES, {
    error: 'Please select a valid status.',
  }),
});

export type ProductFormValues = z.infer<typeof productSchema>;
