import { useQuery } from '@tanstack/react-query';
import { App as AntdApp, Button, Space, Spin, Tag } from 'antd';
import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

import styles from './App.module.scss';

async function getDemoData(): Promise<string> {
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });

  return 'TanStack Query is working!';
}

export default function AppContent() {
  const { message, notification, modal } = AntdApp.useApp();

  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const isAuthenticated = status === 'authenticated';

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ['demo'],
    queryFn: getDemoData,
  });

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
    <main className={styles.container}>
      <h1>{env.appName}</h1>

      <p>Application Providers</p>

      <Tag color={isAuthenticated ? 'green' : 'default'}>{status}</Tag>

      <p>User: {user?.name ?? 'Guest'}</p>

      <Space>
        <Button type="primary" onClick={handleLogin} disabled={isAuthenticated}>
          Mock Login
        </Button>

        <Button onClick={clearSession} disabled={!isAuthenticated}>
          Logout
        </Button>
      </Space>

      <h3>TanStack Query</h3>

      {isPending ? (
        <Spin />
      ) : isError ? (
        <Tag color="red">Query failed</Tag>
      ) : (
        <Tag color="green">{data}</Tag>
      )}

      <Button loading={isFetching} onClick={() => void refetch()}>
        Refetch Data
      </Button>

      <h3>Ant Design Context API</h3>

      <Space wrap>
        <Button
          type="primary"
          onClick={() => {
            message.success('Message is working!');
          }}
        >
          Test Message
        </Button>

        <Button
          onClick={() => {
            notification.success({
              title: 'Success',
              description: 'Notification is working!',
            });
          }}
        >
          Test Notification
        </Button>

        <Button
          onClick={() => {
            modal.info({
              title: 'Information',
              content: 'Modal is working!',
            });
          }}
        >
          Test Modal
        </Button>
      </Space>
    </main>
  );
}
