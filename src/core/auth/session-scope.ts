import { AppError } from '@/core/error/app-error';

import { useAuthStore } from './auth.store';

/**
 * Returns the identity of the current authenticated session, or null.
 * The session ID is not the access token and stays stable across token updates.
 */
export function getActiveSessionId(): string | null {
  const { status, sessionId } = useAuthStore.getState();

  return status === 'authenticated' ? sessionId : null;
}

export function isActiveSession(sessionId: string): boolean {
  return getActiveSessionId() === sessionId;
}

/**
 * Throws when the operation was started by a session that is no longer active,
 * so stale work is never sent with another session's credentials.
 */
export function assertActiveSession(sessionId: string): void {
  if (!isActiveSession(sessionId)) {
    throw new AppError('Your session has changed. Please try again.', {
      kind: 'cancelled',
      code: 'SESSION_CHANGED',
    });
  }
}
