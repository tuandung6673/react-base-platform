import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import { Button, Card, Flex, Typography } from 'antd';

export function LoginPage() {
  const setSession = useAuthStore((state) => state.setSession);

  const handleLogin = () => {
    setSession({
      user: {
        id: '1',
        name: 'Demo User',
      },
      accessToken: 'demo-access-token',
    });
  };

  return (
    <Flex align="center" justify="center" style={{ minHeight: '100vh', padding: 24 }}>
      <Card style={{ width: 400, maxWidth: '100%' }}>
        <Flex vertical gap={16}>
          <Typography.Title level={3}>{env.appName}</Typography.Title>
          <Typography.Text type="secondary">Sign in to your account</Typography.Text>
          <Button type="primary" block disabled={!import.meta.env.DEV} onClick={handleLogin}>
            Mock Login
          </Button>
          <Typography.Text type="secondary">Development authentication demo</Typography.Text>
        </Flex>
      </Card>
    </Flex>
  );
}
