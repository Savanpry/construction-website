import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer/Footer';
import { Header } from '@/components/layout/Header/Header';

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
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
