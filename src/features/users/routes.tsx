/* eslint-disable react-refresh/only-export-components -- this module declares routes, not components */
import { lazy } from 'react';
import { Route } from 'react-router';

const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((module) => ({
    default: module.UsersPage,
  })),
);

export const usersRoutes = <Route path="users" element={<UsersPage />} />;
