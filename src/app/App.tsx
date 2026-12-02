import { Button } from 'antd';

import styles from './App.module.scss';

export default function App() {
  return (
    <main className={styles.container}>
      <h1>React Base Platform</h1>

      <p>Modular Monolith Architecture v1.0</p>

      <Button type="primary">Get Started</Button>
    </main>
  );
}
