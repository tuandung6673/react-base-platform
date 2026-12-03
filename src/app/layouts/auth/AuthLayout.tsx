import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { PageLoader } from '@/shared/ui/page-loader/PageLoader';

import styles from './AuthLayout.module.scss';

export function AuthLayout() {
  return (
    <main className={styles.layout}>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
