import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';

import { queryClient } from './query-client';
import { subscribeSessionLifecycle } from './session-lifecycle';

const KEY = ['probe'];

function login() {
  useAuthStore.getState().setSession({
    user: { id: '1', name: 'Demo User', role: 'admin' },
    accessToken: 'demo-access-token',
  });
}

describe('session lifecycle', () => {
  let unsubscribe: () => void = () => {};

  beforeEach(() => {
    unsubscribe = subscribeSessionLifecycle();
    queryClient.setQueryData(KEY, 'cached');
  });

  afterEach(() => {
    unsubscribe();
    queryClient.clear();
  });

  it('clears the query cache on login', () => {
    login();

    expect(queryClient.getQueryData(KEY)).toBeUndefined();
  });

  it('clears the query cache on logout', () => {
    login();
    queryClient.setQueryData(KEY, 'cached');

    useAuthStore.getState().clearSession();

    expect(queryClient.getQueryData(KEY)).toBeUndefined();
  });

  it('keeps the cache when only the access token changes', () => {
    login();
    queryClient.setQueryData(KEY, 'cached');

    useAuthStore.getState().setAccessToken('refreshed-token');

    expect(queryClient.getQueryData(KEY)).toBe('cached');
  });

  it('stops reacting after unsubscribe', () => {
    unsubscribe();

    login();

    expect(queryClient.getQueryData(KEY)).toBe('cached');
  });
});
