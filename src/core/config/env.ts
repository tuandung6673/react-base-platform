import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_NAME: z.string().trim().min(1),

  VITE_API_BASE_URL: z.url({
    protocol: /^https?$/,
  }),

  VITE_API_TIMEOUT: z.coerce.number().int().positive(),

  VITE_ENABLE_MOCK: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

const result = envSchema.safeParse(import.meta.env);

if (!result.success) {
  console.error('Invalid environment configuration:', result.error.flatten().fieldErrors);

  throw new Error('Invalid environment configuration');
}

export const env = Object.freeze({
  appName: result.data.VITE_APP_NAME,
  apiBaseUrl: result.data.VITE_API_BASE_URL,
  apiTimeout: result.data.VITE_API_TIMEOUT,
  enableMock: result.data.VITE_ENABLE_MOCK,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE,
});
