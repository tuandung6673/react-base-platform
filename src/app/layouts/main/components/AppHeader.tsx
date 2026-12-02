import { useAuthStore } from '@/core/auth/auth.store';
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Button, Dropdown, Layout, Space, Typography } from 'antd';
import styles from '../MainLayout.module.scss';

interface AppHeaderProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
}

export function AppHeader({ collapsed, onToggleSidebar }: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'logout',
      label: 'Logout',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  return (
    <Layout.Header className={styles.header}>
      <Button
        type="text"
        aria-label="Toggle navigation"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggleSidebar}
      />

      <Dropdown
        trigger={['click']}
        placement="bottomRight"
        menu={{
          items: userMenuItems,
          onClick: ({ key }) => {
            if (key === 'logout') {
              clearSession();
            }
          },
        }}
      >
        <Button type="text" className={styles.userTrigger} aria-label="User menu">
          <Space>
            <Avatar icon={<UserOutlined />} />

            <Typography.Text>{user?.name ?? 'User'}</Typography.Text>
          </Space>
        </Button>
      </Dropdown>
    </Layout.Header>
  );
}
