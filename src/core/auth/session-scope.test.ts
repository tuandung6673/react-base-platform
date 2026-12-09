import { describe, expect, it } from 'vitest';

import { useAuthStore } from './auth.store';
import { assertActiveSession, getActiveSessionId, isActiveSession } from './session-scope';

function login() {
  useAuthStore.getState().setSession({
    user: { id: '1', name: 'Demo User', role: 'admin' },
    accessToken: 'demo-access-token',
  });

  return useAuthStore.getState().sessionId ?? '';
}

describe('session scope', () => {
  it('has no active session while logged out', () => {
    expect(getActiveSessionId()).toBeNull();
    expect(() => assertActiveSession('any')).toThrow();
  });

  it('accepts the current session', () => {
    const sessionId = login();

    expect(getActiveSessionId()).toBe(sessionId);
    expect(isActiveSession(sessionId)).toBe(true);
    expect(() => assertActiveSession(sessionId)).not.toThrow();
  });

  it('rejects a previous session after re-login with the same token', () => {
    const previous = login();
    useAuthStore.getState().clearSession();
    login();

    expect(isActiveSession(previous)).toBe(false);
    expect(() => assertActiveSession(previous)).toThrow(
      expect.objectContaining({ kind: 'cancelled', code: 'SESSION_CHANGED' }),
    );
  });
});
