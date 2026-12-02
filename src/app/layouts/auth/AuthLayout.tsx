import { Spin } from 'antd';
import { Suspense } from 'react';
import { Outlet } from 'react-router';

import styles from './AuthLayout.module.scss';

export function AuthLayout() {
  return (
    <main className={styles.layout}>
      <Suspense fallback={<Spin size="large" />}>
        <Outlet />
      </Suspense>
    </main>
  );
}
