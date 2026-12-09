/* eslint-disable react-refresh/only-export-components -- this module declares routes, not components */
import { lazy } from 'react';
import { Route } from 'react-router';

const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((module) => ({
    default: module.CategoriesPage,
  })),
);

const CategoryFormPage = lazy(() =>
  import('./pages/CategoryFormPage').then((module) => ({
    default: module.CategoryFormPage,
  })),
);

export const categoriesRoutes = (
  <Route path="categories">
    <Route index element={<CategoriesPage />} />
    <Route path="them-moi" element={<CategoryFormPage />} />
    <Route path=":id" element={<CategoryFormPage />} />
  </Route>
);
