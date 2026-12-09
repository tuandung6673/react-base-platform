import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuthStore } from '@/core/auth/auth.store';

export function GuestGuard() {
  const status = useAuthStore((state) => state.status);
  const role = useAuthStore((state) => state.user?.role);
  const location = useLocation();

  if (status === 'authenticated') {
    const from: unknown = location.state?.from;

    const redirectTo =
      typeof from === 'string' &&
      from.startsWith('/') &&
      !from.startsWith('//') &&
      !from.includes('\\') &&
      !/^\/login(?:[/?#]|$)/i.test(from)
        ? from
        : role === 'admin'
          ? '/admin'
          : '/';

    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
