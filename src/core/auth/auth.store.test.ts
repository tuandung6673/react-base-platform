import { describe, expect, it } from 'vitest';

import { useAuthStore } from './auth.store';

const session = {
  user: { id: '1', name: 'Demo User', role: 'admin' as const },
  accessToken: 'token-a',
};

describe('auth store', () => {
  it('starts unauthenticated', () => {
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      accessToken: null,
      sessionId: null,
      status: 'unauthenticated',
    });
  });

  it('setSession stores user, token, status and a session ID', () => {
    useAuthStore.getState().setSession(session);

    const state = useAuthStore.getState();

    expect(state.status).toBe('authenticated');
    expect(state.user).toEqual(session.user);
    expect(state.accessToken).toBe('token-a');
    expect(state.sessionId).toEqual(expect.any(String));
    expect(state.sessionId).not.toBe(state.accessToken);
  });

  it('creates a distinct session ID for every login, even with the same token', () => {
    useAuthStore.getState().setSession(session);
    const first = useAuthStore.getState().sessionId;

    useAuthStore.getState().clearSession();
    useAuthStore.getState().setSession(session);
    const second = useAuthStore.getState().sessionId;

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(second).not.toBe(first);
  });

  it('setAccessToken updates the token but keeps the session identity', () => {
    useAuthStore.getState().setSession(session);
    const { sessionId } = useAuthStore.getState();

    useAuthStore.getState().setAccessToken('token-b');

    expect(useAuthStore.getState().accessToken).toBe('token-b');
    expect(useAuthStore.getState().sessionId).toBe(sessionId);
  });

  it('setAccessToken does not create a session while unauthenticated', () => {
    useAuthStore.getState().setAccessToken('token-b');

    expect(useAuthStore.getState()).toMatchObject({
      accessToken: null,
      sessionId: null,
      status: 'unauthenticated',
    });
  });

  it('clearSession resets the state', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().clearSession();

    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      accessToken: null,
      sessionId: null,
      status: 'unauthenticated',
    });
  });
});
