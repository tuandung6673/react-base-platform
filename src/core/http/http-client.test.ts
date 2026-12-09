import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import { AppError } from '@/core/error/app-error';

import { server } from '../../../mocks/server';
import { recordRequests } from '../../../tests/msw-utils';
import { signInTestUser, TEST_ACCESS_TOKEN } from '../../../tests/render-with-providers';
import { httpClient } from './http-client';

const PROBE_URL = `${env.apiBaseUrl}/probe`;

function echoAuthorization() {
  server.use(
    http.get(PROBE_URL, ({ request }) =>
      HttpResponse.json({ authorization: request.headers.get('Authorization') }),
    ),
  );
}

/** A handler whose response is released manually, to simulate a slow request. */
function deferredResponse(status: number) {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.get(PROBE_URL, async () => {
      await released;
      return HttpResponse.json({}, { status });
    }),
  );

  return release;
}

describe('httpClient', () => {
  it('uses the configured API base URL', () => {
    expect(httpClient.defaults.baseURL).toBe(env.apiBaseUrl);
  });

  it('sends the bearer token of the authenticated session', async () => {
    echoAuthorization();
    signInTestUser();

    const response = await httpClient.get<{ authorization: string | null }>('/probe');

    expect(response.data.authorization).toBe(`Bearer ${TEST_ACCESS_TOKEN}`);
  });

  it('sends no Authorization header when logged out', async () => {
    echoAuthorization();

    const response = await httpClient.get<{ authorization: string | null }>('/probe');

    expect(response.data.authorization).toBeNull();
  });

  it('rejects requests to another origin before sending them', async () => {
    signInTestUser();

    // No handler exists for this origin: if the request were sent, MSW would fail the test.
    await expect(httpClient.get('https://untrusted.example.com/steal')).rejects.toBeInstanceOf(
      AppError,
    );
  });

  it('normalizes HTTP errors', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 500 })));

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ kind: 'http', status: 500 });
  });

  it('clears the current session on 401 from that session', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 401 })));
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('does not clear the session on 403', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 403 })));
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 403 });

    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('ignores a late 401 from a previous session that used the same token', async () => {
    const release = deferredResponse(401);
    signInTestUser();

    const staleRequest = httpClient.get('/probe');

    // Re-login with the same demo token: a new session identity.
    useAuthStore.getState().clearSession();
    const newSessionId = signInTestUser();

    release();
    await expect(staleRequest).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      sessionId: newSessionId,
    });
  });

  it('cancels a request through AbortSignal', async () => {
    const release = deferredResponse(200);
    const controller = new AbortController();

    const request = httpClient.get('/probe', { signal: controller.signal });
    controller.abort();

    await expect(request).rejects.toMatchObject({ kind: 'cancelled' });
    release();
  });
});

describe('httpClient token refresh', () => {
  const REFRESH_URL = `${env.apiBaseUrl}/Login/PostRefreshToken`;
  const NEW_TOKEN = 'refreshed-token';

  /** Accepts only the refreshed token; the original one is "expired". */
  function expireOriginalToken() {
    server.use(
      http.get(PROBE_URL, ({ request }) =>
        request.headers.get('Authorization') === `Bearer ${NEW_TOKEN}`
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 }),
      ),
    );
  }

  function refreshReturns(userId: string) {
    server.use(
      http.post(REFRESH_URL, () =>
        HttpResponse.json({ id: userId, username: 'Test User', role: 'admin', token: NEW_TOKEN }),
      ),
    );
  }

  it('refreshes once on 401, retries the request and keeps the same session', async () => {
    expireOriginalToken();
    refreshReturns('1');
    const sessionId = signInTestUser();
    const recorder = recordRequests();

    const response = await httpClient.get<{ ok: boolean }>('/probe');

    expect(response.data.ok).toBe(true);
    expect(recorder.find('POST', '/PostRefreshToken')).toHaveLength(1);
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      sessionId,
      accessToken: NEW_TOKEN,
    });
    recorder.stop();
  });

  it('shares one refresh between simultaneous 401s', async () => {
    expireOriginalToken();
    refreshReturns('1');
    signInTestUser();
    const recorder = recordRequests();

    await Promise.all([
      httpClient.get('/probe'),
      httpClient.get('/probe'),
      httpClient.get('/probe'),
    ]);

    expect(recorder.find('POST', '/PostRefreshToken')).toHaveLength(1);
    recorder.stop();
  });

  it('ends the session when the refresh is rejected', async () => {
    expireOriginalToken();
    server.use(http.post(REFRESH_URL, () => new HttpResponse(null, { status: 401 })));
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('does not retry forever when the refreshed token is still rejected', async () => {
    server.use(http.get(PROBE_URL, () => HttpResponse.json({}, { status: 401 })));
    refreshReturns('1');
    signInTestUser();
    const recorder = recordRequests();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 401 });

    expect(recorder.find('GET', '/probe')).toHaveLength(2);
    expect(recorder.find('POST', '/PostRefreshToken')).toHaveLength(1);
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    recorder.stop();
  });

  it('does not replace the session with a different user returned by the refresh', async () => {
    expireOriginalToken();
    refreshReturns('someone-else');
    signInTestUser();

    await expect(httpClient.get('/probe')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({ status: 'unauthenticated', accessToken: null });
  });

  it('does not refresh because of a late 401 from a previous session', async () => {
    const release = deferredResponse(401);
    signInTestUser();
    const recorder = recordRequests();

    const staleRequest = httpClient.get('/probe');
    useAuthStore.getState().clearSession();
    signInTestUser();

    release();
    await expect(staleRequest).rejects.toMatchObject({ status: 401 });

    expect(recorder.find('POST', '/PostRefreshToken')).toHaveLength(0);
    expect(useAuthStore.getState().status).toBe('authenticated');
    recorder.stop();
  });
});
