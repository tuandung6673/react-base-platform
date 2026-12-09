import axios from 'axios';

import { env } from '@/core/config/env';

import { useAuthStore } from './auth.store';
import { parseSessionResponse } from './session-response';

import type { AuthSession } from './auth.types';

/**
 * Illustrative contract, to be confirmed with the backend: the refresh token lives in an
 * httpOnly cookie that the server sets at login. Neither endpoint takes a body, and refresh
 * answers with the same shape as login. JavaScript never sees the refresh token.
 */
export const REFRESH_PATH = '/Login/PostRefreshToken';
export const LOGOUT_PATH = '/Login/PostLogout';

// Deliberately not `httpClient`: these calls must not carry the (possibly expired) bearer
// token and must not trigger the refresh-on-401 logic of `httpClient`. It talks to the same
// configured API origin only and sends the cookie.
const sessionClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

let inFlight: Promise<AuthSession | null> | null = null;

async function requestRefresh(): Promise<AuthSession | null> {
  try {
    const response = await sessionClient.post<unknown>(REFRESH_PATH);

    return parseSessionResponse(response.data);
  } catch {
    // No cookie, expired or revoked refresh token, or the server is unreachable: either way
    // there is no session to restore.
    return null;
  }
}

/**
 * Asks the server for a new access token using the refresh cookie. Resolves to null when
 * that is not possible. Concurrent callers share one request, so a rotating refresh token
 * is never spent twice.
 */
export function refreshSession(): Promise<AuthSession | null> {
  inFlight ??= requestRefresh().finally(() => {
    inFlight = null;
  });

  return inFlight;
}

/**
 * Ends the session. The local session is cleared first so the UI reacts at once; the server
 * is then asked, best-effort, to revoke the refresh cookie. If that call fails the cookie
 * stays valid until it expires on the server.
 */
export async function signOut(): Promise<void> {
  useAuthStore.getState().clearSession();

  try {
    await sessionClient.post(LOGOUT_PATH);
  } catch {
    // Nothing more to do on the client.
  }
}
