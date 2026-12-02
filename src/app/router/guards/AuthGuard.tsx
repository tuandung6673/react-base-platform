import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/core/auth/auth.store';

export function AuthGuard() {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();
  if (status !== 'authenticated') {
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
  return <Outlet />;
}
