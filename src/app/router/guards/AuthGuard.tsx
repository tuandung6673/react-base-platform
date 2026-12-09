import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuthStore } from '@/core/auth/auth.store';

import type { UserRole } from '@/core/auth/auth.types';

/**
 * Protects routes by session token and, optionally, role. This is a UI restriction
 * only: the backend must authorize every request on its own.
 */
export function AuthGuard({ requiredRole }: { requiredRole?: UserRole }) {
  const status = useAuthStore((state) => state.status);
  const accessToken = useAuthStore((state) => state.accessToken);
  const role = useAuthStore((state) => state.user?.role);
  const location = useLocation();

  if (status !== 'authenticated' || !accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}${location.hash}`,
        }}
      />
    );
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
