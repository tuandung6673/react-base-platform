/* eslint-disable react-refresh/only-export-components -- this module declares routes, not components */
import { lazy } from 'react';
import { Route } from 'react-router';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);

export const authRoutes = <Route path="login" element={<LoginPage />} />;
