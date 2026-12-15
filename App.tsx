import { useEffect } from 'react';
import { AuthGate } from './components/AuthGate/AuthGate';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { LevelDashboard } from './pages/LevelDashboard/LevelDashboard';

export default function App() {
  useEffect(() => {
    try {
      if (window.location.pathname === '/') {
        window.history.replaceState(null, '', '/Lvl-Dashboard');
      }
    } catch {
      // Ignore history API restrictions in sandboxed environments
    }
  }, []);

  return (
    <ErrorBoundary>
      <AuthGate>
        {({ initialAccount, onSignOut }) => (
          <LevelDashboard
            initialAccount={initialAccount}
            onSignOut={onSignOut}
          />
        )}
      </AuthGate>
    </ErrorBoundary>
  );
}
