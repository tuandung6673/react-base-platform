import { DashboardOutlined } from '@ant-design/icons';

import type { ReactNode } from 'react';

interface NavigationItem {
  key: string;
  label: string;
  path: string;
  icon: ReactNode;
}

export const navigationItems: NavigationItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardOutlined />,
  },
];

export function getActiveNavigationItem(pathname: string) {
  return navigationItems
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
}
