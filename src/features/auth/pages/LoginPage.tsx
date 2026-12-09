import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { env } from '@/core/config/env';
import { AppError } from '@/core/error/app-error';

import { useLogin } from '../hooks/useLogin';

import styles from './LoginPage.module.scss';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Vui lòng nhập tên đăng nhập.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
});

function getLoginErrorMessage(error: Error): string {
  if (error instanceof AppError) {
    if (error.status === 400 || error.status === 401 || error.status === 404) {
      return 'Sai tên đăng nhập hoặc mật khẩu.';
    }

    if (error.kind === 'network' || error.kind === 'timeout') {
      return 'Không kết nối được máy chủ. Vui lòng thử lại.';
    }
  }

  return 'Đăng nhập không thành công. Vui lòng thử lại.';
}

/** Redirecting after a successful login is the job of the router's GuestGuard. */
export function LoginPage() {
  const loginMutation = useLogin();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = handleSubmit((values) => {
    if (!loginMutation.isPending) {
      loginMutation.mutate(values);
    }
  });

  return (
    <main className={styles.page}>
      <Card className={styles.card}>
        <Typography.Title level={3}>Đăng nhập {env.appName}</Typography.Title>

        <form noValidate onSubmit={(event) => void submit(event)}>
          <Form layout="vertical" component={false}>
            {loginMutation.error && (
              <Alert
                type="error"
                showIcon
                title={getLoginErrorMessage(loginMutation.error)}
                style={{ marginBottom: 16 }}
              />
            )}

            <Controller
              name="username"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label="Tên đăng nhập"
                  htmlFor="login-username"
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input {...field} id="login-username" autoComplete="username" />
                </Form.Item>
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label="Mật khẩu"
                  htmlFor="login-password"
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.Password {...field} id="login-password" autoComplete="current-password" />
                </Form.Item>
              )}
            />

            <Button type="primary" htmlType="submit" block loading={loginMutation.isPending}>
              Đăng nhập
            </Button>
          </Form>
        </form>
      </Card>
    </main>
  );
}
