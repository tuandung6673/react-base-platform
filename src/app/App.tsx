import { AppProviders } from './providers/AppProviders';
import { SessionRestorer } from './providers/SessionRestorer';
import { AppRouter } from './router/AppRouter';

export default function App() {
  return (
    <AppProviders>
      <SessionRestorer>
        <AppRouter />
      </SessionRestorer>
    </AppProviders>
  );
}
