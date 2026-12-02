import { env } from '@/core/config/env';
import { Drawer, Flex, Grid, Layout, Spin } from 'antd';
import { Suspense, useState } from 'react';
import { Outlet } from 'react-router';
import { AppBreadcrumb } from './components/AppBreadcrumb';
import { AppHeader } from './components/AppHeader';
import { AppSidebar } from './components/AppSidebar';

import styles from './MainLayout.module.scss';

const { Sider, Content, Footer } = Layout;
const { useBreakpoint } = Grid;

export function MainLayout() {
  const screens = useBreakpoint();

  const isMobile = screens.lg !== true;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (isMobile) {
      setMobileMenuOpen((previous) => !previous);
      return;
    }

    setCollapsed((previous) => !previous);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <Layout className={styles.layout}>
      {!isMobile && (
        <Sider
          theme="dark"
          width={240}
          collapsedWidth={80}
          collapsed={collapsed}
          collapsible
          trigger={null}
          className={styles.sidebar}
        >
          <AppSidebar collapsed={collapsed} onNavigate={handleCloseMobileMenu} />
        </Sider>
      )}

      <Drawer
        placement="left"
        title="Navigation"
        size={240}
        open={isMobile && mobileMenuOpen}
        onClose={handleCloseMobileMenu}
        styles={{
          body: {
            padding: 0,
            background: '#001529',
          },
        }}
      >
        <AppSidebar collapsed={false} onNavigate={handleCloseMobileMenu} />
      </Drawer>

      <Layout className={styles.main}>
        <AppHeader
          collapsed={isMobile ? !mobileMenuOpen : collapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        <Content className={styles.content}>
          <div className={styles.breadcrumb}>
            <AppBreadcrumb />
          </div>

          <div className={styles.pageContent}>
            <Suspense
              fallback={
                <Flex align="center" justify="center" className={styles.loading}>
                  <Spin size="large" />
                </Flex>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </Content>

        <Footer className={styles.footer}>
          {env.appName} © {new Date().getFullYear()}
        </Footer>
      </Layout>
    </Layout>
  );
}
