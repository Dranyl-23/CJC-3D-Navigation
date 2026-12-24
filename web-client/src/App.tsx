import { lazy, Suspense, useEffect, useState } from 'react';
import { AppShell } from './ui/AppShell';

const LazyAdminApp = lazy(() =>
  import('./admin/AdminApp').then((mod) => ({ default: mod.AdminApp })),
);

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash.startsWith('#/admin') ||
    window.location.hash === '#admin' ||
    window.location.pathname.startsWith('/admin')
  );
}

export function App() {
  const [showAdmin, setShowAdmin] = useState<boolean>(isAdminLocation);

  useEffect(() => {
    const sync = () => setShowAdmin(isAdminLocation());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const handleBackToMap = () => {
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState({}, '', '/');
    } else {
      window.location.hash = '';
    }
    setShowAdmin(false);
  };

  if (showAdmin) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-slate-50 text-xs font-medium text-slate-600">
            Loading Campus Admin CMS...
          </div>
        }
      >
        <LazyAdminApp onBackToMap={handleBackToMap} />
      </Suspense>
    );
  }

  return <AppShell />;
}

export default App;
