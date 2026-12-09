import { LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Button, Layout, Space, Typography } from 'antd';

import { useAuthStore } from '@/core/auth/auth.store';

import styles from '../MainLayout.module.scss';

interface AppHeaderProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
}

export function AppHeader({ collapsed, onToggleSidebar }: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <Layout.Header className={styles.header}>
      <Button
        type="text"
        aria-label="Toggle navigation"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggleSidebar}
      />

      <Space>
        <Typography.Text>{user?.name}</Typography.Text>
        <Button type="text" icon={<LogoutOutlined />} onClick={clearSession}>
          Đăng xuất
        </Button>
      </Space>
    </Layout.Header>
  );
}
