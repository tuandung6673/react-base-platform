import { useEffect, useState } from 'react';

import { useAuthStore } from '@/core/auth/auth.store';
import { refreshSession } from '@/core/auth/session-api';
import { getActiveSessionId } from '@/core/auth/session-scope';
import { PageLoader } from '@/shared/ui/page-loader/PageLoader';

import type { ReactNode } from 'react';

/**
 * The access token only lives in memory, so a reload starts signed out. Before rendering the
 * app, ask the server for a new access token with the refresh cookie; the router guards then
 * see the restored session instead of redirecting to the login page.
 */
export function SessionRestorer({ children }: { children: ReactNode }) {
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let active = true;

    void refreshSession().then((session) => {
      if (!active) {
        return;
      }

      if (session && getActiveSessionId() === null) {
        useAuthStore.getState().setSession(session);
      }

      setRestoring(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return restoring ? <PageLoader minHeight="100vh" /> : children;
}
