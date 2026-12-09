import { Button, Flex, Typography } from 'antd';
import { Link } from 'react-router';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

/** Placeholder until the storefront is specified. */
export function HomePage() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <main>
      <Flex vertical align="center" gap={16} style={{ padding: 48 }}>
        <Typography.Title level={2}>{env.appName}</Typography.Title>
        <Typography.Text type="secondary">Trang bán hàng đang được xây dựng.</Typography.Text>

        {user ? (
          <>
            <Typography.Text>Xin chào, {user.name}</Typography.Text>
            {user.role === 'admin' && <Link to="/admin">Vào trang quản trị</Link>}
            <Button onClick={clearSession}>Đăng xuất</Button>
          </>
        ) : (
          <Link to="/login">Đăng nhập</Link>
        )}
      </Flex>
    </main>
  );
}
