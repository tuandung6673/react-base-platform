import { Button, Space, Tag } from 'antd';
import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import styles from './App.module.scss';
import { AxiosError } from 'axios';
import { httpClient } from '@/core/http/http-client';

export default function App() {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const isAuthenticated = status === 'authenticated';

  const handleLogin = () => {
    setSession({
      user: {
        id: '1',
        name: 'Demo User',
      },
      accessToken: 'demo-access-token',
    });
  };

  const handleTestRequest = async () => {
    const response = await httpClient.get('/test', {
      adapter: async (config) => ({
        data: {
          url: config.url,
          baseURL: config.baseURL,
          timeout: config.timeout,
          authorization: config.headers.get('Authorization'),
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }),
    });
    console.warn('Request test:', response.data);
  };

  const handleTestUnauthorized = async () => {
    try {
      await httpClient.get('/test', {
        adapter: async (config) => {
          throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
            data: { message: 'Unauthorized' },
            status: 401,
            statusText: 'Unauthorized',
            headers: {},
            config,
          });
        },
      });
    } catch (error) {
      console.warn('Unauthorized test:', error);
    }
  };

  return (
    <main className={styles.container}>
      <h1>{env.appName}</h1>
      <p>Authentication Foundation</p>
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
      <Space>
        <Button onClick={handleTestRequest}>Test Request</Button>
        <Button danger onClick={handleTestUnauthorized}>
          Test HTTP 401
        </Button>
      </Space>
    </main>
  );
}
