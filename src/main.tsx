import App from '@/app/App';
import { ErrorFallback } from '@/app/ErrorFallback';
import '@/app/styles/global.scss';
import { ErrorBoundary } from '@/core/error/ErrorBoundary';
import 'antd/dist/reset.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallback={(reset) => <ErrorFallback onReset={reset} />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
