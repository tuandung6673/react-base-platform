import axios from 'axios';
import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import { normalizeError } from '@/core/error/normalize-error';

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: {
    Accept: 'application/json',
  },
});

// Request Interceptor
httpClient.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

// Response Interceptor
httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const { accessToken, clearSession } = useAuthStore.getState();
      const requestAuthorization = error.config?.headers.get('Authorization');
      if (accessToken && requestAuthorization === `Bearer ${accessToken}`) {
        clearSession();
      }
    }
    return Promise.reject(normalizeError(error));
  },
);
