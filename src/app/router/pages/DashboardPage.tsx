import { Button, Flex, Space, Tag, Typography } from 'antd';
import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <Flex vertical gap={16} style={{ padding: 24 }}>
      <Typography.Title level={2}>{env.appName}</Typography.Title>
      <Typography.Title level={4}>Dashboard</Typography.Title>
      <Space>
        <Typography.Text>Welcome, {user?.name}</Typography.Text>
        <Tag color="green">Authenticated</Tag>
      </Space>
      <Typography.Text type="secondary">This is a protected route.</Typography.Text>
      <div>
        <Button danger onClick={clearSession}>
          Logout
        </Button>
      </div>
    </Flex>
  );
}
