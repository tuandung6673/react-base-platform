import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/app/App';
import { ErrorFallback } from '@/app/ErrorFallback';
import { env } from '@/core/config/env';
import { ErrorBoundary } from '@/core/error/ErrorBoundary';
import '@/app/styles/global.scss';
import 'antd/dist/reset.css';

async function enableMocking() {
  if (!import.meta.env.DEV || !env.enableMock) {
    return;
  }
  const { worker } = await import('../mocks/browser');
  await worker.start({
    onUnhandledFrame: 'bypass',
  });
}

async function bootstrap() {
  await enableMocking();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary fallback={(reset) => <ErrorFallback onReset={reset} />}>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}

void bootstrap().catch((error: unknown) => {
  if (import.meta.env.DEV) {
    console.error('Application bootstrap failed:', error);
  }
  const root = document.getElementById('root');
  if (root) {
    root.textContent = 'Unable to initialize the application. Please reload.';
  }
});
