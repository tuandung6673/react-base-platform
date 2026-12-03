import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import { normalizeError } from '@/core/error/normalize-error';
import axios from 'axios';

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: {
    Accept: 'application/json',
  },
});

// Session that attached credentials to each request. Keyed by the request config,
// which axios passes unchanged to the adapter and exposes again as error.config.
const requestSessions = new WeakMap<object, string>();

// Request Interceptor
// Registered as synchronous so credentials are read in the same call stack that
// dispatches the request: a caller that verifies its session immediately before
// calling the HTTP client cannot have another session's token attached.
httpClient.interceptors.request.use(
  (config) => {
    const trustedOrigin = new URL(env.apiBaseUrl).origin;

    const requestOrigin = new URL(config.url ?? '', config.baseURL ?? env.apiBaseUrl).origin;

    if (requestOrigin !== trustedOrigin) {
      throw new Error('HTTP Client only supports the configured API origin');
    }

    const { accessToken, sessionId } = useAuthStore.getState();

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);

      if (sessionId) {
        requestSessions.set(config, sessionId);
      }
    }

    return config;
  },
  undefined,
  { synchronous: true },
);

// Response Interceptor
httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
      // Compare session identity, not the token: a token can be reused by a newer
      // session, and a late 401 from an old session must not log that session out.
      const requestSessionId = requestSessions.get(error.config);
      const { sessionId, clearSession } = useAuthStore.getState();

      if (requestSessionId !== undefined && requestSessionId === sessionId) {
        clearSession();
      }
    }
    return Promise.reject(normalizeError(error));
  },
);
