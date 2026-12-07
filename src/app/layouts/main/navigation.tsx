import { DashboardOutlined, ShoppingOutlined, TeamOutlined } from '@ant-design/icons';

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
  {
    key: 'users',
    label: 'Users',
    path: '/users',
    icon: <TeamOutlined />,
  },
  {
    key: 'products',
    label: 'Products',
    path: '/products',
    icon: <ShoppingOutlined />,
  },
];

export function getActiveNavigationItem(pathname: string) {
  return navigationItems
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
}
