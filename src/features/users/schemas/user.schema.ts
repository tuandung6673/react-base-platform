import { z } from 'zod';
import { USER_ROLES, USER_STATUSES } from '../types';

export const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters.')
    .max(100, 'Name must not exceed 100 characters.'),

  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .max(254, 'Email must not exceed 254 characters.')
    .pipe(z.email('Please enter a valid email address.')),

  role: z.enum(USER_ROLES, {
    error: 'Please select a valid role.',
  }),

  status: z.enum(USER_STATUSES, {
    error: 'Please select a valid status.',
  }),
});

export type UserFormValues = z.infer<typeof userSchema>;
