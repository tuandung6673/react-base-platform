import { env } from '@/core/config/env';
import styles from './App.module.scss';

export default function App() {
  return (
    <main className={styles.container}>
      <h1>{env.appName}</h1>
      <p>Modular Monolith Architecture v1.0</p>

      <p>Environment: {env.mode}</p>

      <p>API URL: {env.apiBaseUrl}</p>

      <p>API Timeout: {env.apiTimeout}ms</p>
    </main>
  );
}
