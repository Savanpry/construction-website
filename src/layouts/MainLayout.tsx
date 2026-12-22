import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer/Footer';
import { Header } from '@/components/layout/Header/Header';

function RouteLoadingFallback() {
  return (
    <div
      className="route-loading-boundary"
      aria-busy="true"
      aria-label="Loading page"
      style={{ minHeight: '100vh', backgroundColor: 'var(--color-background)' }}
    />
  );
}

export function MainLayout() {
  const { pathname } = useLocation();
  const transparentOverHero = pathname === '/';

  return (
    <div className="site-wrapper">
      <Header transparentOverHero={transparentOverHero} />
      <main
        id="main-content"
        tabIndex={-1}
        className={transparentOverHero ? undefined : 'site-main--offset'}
      >
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
