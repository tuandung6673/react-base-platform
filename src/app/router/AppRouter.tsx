import { lazy, Suspense } from 'react';

import { BrowserRouter, Route, Routes } from 'react-router';

import { MainLayout } from '@/app/layouts/main/MainLayout';
import { authRoutes } from '@/features/auth';
import { categoriesRoutes } from '@/features/categories';
import { PageLoader } from '@/shared/ui/page-loader/PageLoader';

import { AuthGuard } from './guards/AuthGuard';
import { GuestGuard } from './guards/GuestGuard';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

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
          {/* Storefront */}
          <Route path="/" element={<HomePage />} />

          {/* Guest Routes */}
          <Route element={<GuestGuard />}>{authRoutes}</Route>

          {/* Admin: every route below requires the admin role */}
          <Route path="admin" element={<AuthGuard requiredRole="admin" />}>
            <Route element={<MainLayout />}>
              <Route index element={<DashboardPage />} />

              {/* Feature Routes */}
              {categoriesRoutes}
            </Route>
          </Route>

          {/* Public Routes */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
