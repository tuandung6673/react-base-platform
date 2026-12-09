import { env } from '@/core/config/env';
import { Menu } from 'antd';
import { useLocation, useNavigate } from 'react-router';
import styles from '../MainLayout.module.scss';
import { getActiveNavigationItem, navigationItems } from '../navigation';

interface AppSidebarProps {
  collapsed: boolean;
  onNavigate: () => void;
}

export function AppSidebar({ collapsed, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeItem = getActiveNavigationItem(location.pathname);

  return (
    <>
      <div className={styles.logo}>{collapsed ? 'OP' : env.appName}</div>
      <nav aria-label="Main navigation">
        <Menu
          theme="dark"
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={activeItem ? [activeItem.key] : []}
          items={navigationItems.map((item) => ({
            key: item.key,
            label: item.label,
            icon: item.icon,
          }))}
          onClick={({ key }) => {
            const item = navigationItems.find((navigationItem) => navigationItem.key === key);
            if (item) {
              navigate(item.path);
              onNavigate();
            }
          }}
        />
      </nav>
    </>
  );
}
