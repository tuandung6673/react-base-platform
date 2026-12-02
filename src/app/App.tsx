import { Button, Space, Tag } from 'antd';
import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import styles from './App.module.scss';
import { AxiosError } from 'axios';
import { httpClient } from '@/core/http/http-client';
import { AppError } from '@/core/error/app-error';
import { useState } from 'react';

export default function App() {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const isAuthenticated = status === 'authenticated';

  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Testing Error Boundary');
  }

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

  const handleTestError = async (status: number) => {
    try {
      await httpClient.get('/test', {
        adapter: async (config) => {
          throw new AxiosError(
            'Mock HTTP Error',
            status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST',
            config,
            undefined,
            {
              data: {},
              status,
              statusText: 'Mock Error',
              headers: {},
              config,
            },
          );
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        console.warn('Normalized Error:', {
          name: error.name,
          kind: error.kind,
          message: error.message,
          status: error.status,
          code: error.code,
        });
      }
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
      <Space wrap>
        <Button onClick={() => handleTestError(400)}>Test 400</Button>
        <Button onClick={() => handleTestError(401)}>Test 401</Button>
        <Button onClick={() => handleTestError(403)}>Test 403</Button>
        <Button onClick={() => handleTestError(500)}>Test 500</Button>
      </Space>
      <Space>
        <Button danger onClick={() => setShouldCrash(true)}>
          Test Render Error
        </Button>
      </Space>
    </main>
  );
}
