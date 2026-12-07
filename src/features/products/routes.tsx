/* eslint-disable react-refresh/only-export-components -- this module declares routes, not components */
import { lazy } from 'react';
import { Route } from 'react-router';

const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((module) => ({
    default: module.ProductsPage,
  })),
);

export const productsRoutes = <Route path="products" element={<ProductsPage />} />;
