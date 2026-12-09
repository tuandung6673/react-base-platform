import { useAuthStore } from '@/core/auth/auth.store';
import { refreshSession } from '@/core/auth/session-api';
import { getActiveSessionId, isActiveSession } from '@/core/auth/session-scope';
import { env } from '@/core/config/env';
import { normalizeError } from '@/core/error/normalize-error';
import axios from 'axios';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Set on the retry that follows a token refresh, so a second 401 ends the session. */
    retriedAfterRefresh?: boolean;
  }
}

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  // Lets the browser keep and send the httpOnly refresh cookie. The request interceptor
  // below only allows the configured API origin, so cookies never go elsewhere.
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

// Session that attached credentials to each request. Keyed by the request config,
// which axios passes unchanged to the adapter and exposes again as error.config.
const requestSessions = new WeakMap<object, string>();
// Token each request was sent with, to tell "my token expired" from "someone already refreshed".
const requestTokens = new WeakMap<object, string>();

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

      requestTokens.set(config, accessToken);

      if (sessionId) {
        requestSessions.set(config, sessionId);
      }
    }

    return config;
  },
  undefined,
  { synchronous: true },
);

/**
 * Makes sure the session has a token newer than the one a request failed with.
 * Returns false when the request must not be retried.
 */
async function ensureFreshToken(sessionId: string, failedToken: string | undefined) {
  const current = useAuthStore.getState();

  // Another request already refreshed while this one was in flight.
  if (current.accessToken !== null && current.accessToken !== failedToken) {
    return true;
  }

  const refreshed = await refreshSession();

  // The user may have signed out or in again while waiting: never apply to another session.
  if (!isActiveSession(sessionId) || refreshed === null) {
    return false;
  }

  // A refresh that returns another identity must not silently replace the session.
  if (refreshed.user.id !== useAuthStore.getState().user?.id) {
    return false;
  }

  useAuthStore.getState().setAccessToken(refreshed.accessToken);

  return true;
}

// Response Interceptor
httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
      const config = error.config;
      // Compare session identity, not the token: a token can be reused by a newer
      // session, and a late 401 from an old session must not refresh or log out that session.
      const requestSessionId = requestSessions.get(config);

      if (requestSessionId !== undefined && requestSessionId === getActiveSessionId()) {
        if (
          config.retriedAfterRefresh !== true &&
          (await ensureFreshToken(requestSessionId, requestTokens.get(config)))
        ) {
          // axios builds a new config for the retry, so the marker travels inside it.
          return httpClient.request({ ...config, retriedAfterRefresh: true });
        }

        if (isActiveSession(requestSessionId)) {
          useAuthStore.getState().clearSession();
        }
      }
    }

    throw normalizeError(error);
  },
);
