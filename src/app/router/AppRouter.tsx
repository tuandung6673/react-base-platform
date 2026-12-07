import { lazy, Suspense } from 'react';

import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { AuthLayout } from '@/app/layouts/auth/AuthLayout';
import { MainLayout } from '@/app/layouts/main/MainLayout';
import { productsRoutes } from '@/features/products';
import { usersRoutes } from '@/features/users';
import { PageLoader } from '@/shared/ui/page-loader/PageLoader';

import { AuthGuard } from './guards/AuthGuard';
import { GuestGuard } from './guards/GuestGuard';
import { NotFoundPage } from './pages/NotFoundPage';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader minHeight="100vh" />}>
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Guest Routes */}
          <Route element={<GuestGuard />}>
            <Route element={<AuthLayout />}>
              <Route path="login" element={<LoginPage />} />
            </Route>
          </Route>

          {/* Protected Routes */}
          <Route element={<AuthGuard />}>
            <Route element={<MainLayout />}>
              <Route path="dashboard" element={<DashboardPage />} />

              {/* Feature Routes */}
              {usersRoutes}
              {productsRoutes}
            </Route>
          </Route>

          {/* Public Routes */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
