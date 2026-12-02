import { lazy, Suspense } from 'react';
import { Flex, Spin } from 'antd';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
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
      <Suspense
        fallback={
          <Flex align="center" justify="center" style={{ minHeight: '100vh' }}>
            <Spin size="large" />
          </Flex>
        }
      >
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Guest Routes */}
          <Route element={<GuestGuard />}>
            <Route path="login" element={<LoginPage />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<AuthGuard />}>
            <Route path="dashboard" element={<DashboardPage />} />
          </Route>

          {/* Public Routes */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
