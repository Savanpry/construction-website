import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import { MobileMenu } from './MobileMenu';
import './Header.css';

interface HeaderProps {
  /**
   * Enables transparent light-on-dark styling at scroll top.
   * Keep false until a dark photographic hero is present on the route.
   */
  transparentOverHero?: boolean;
}

const DESKTOP_NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about', end: false },
  { label: 'Services', to: '/services', end: false },
  { label: 'Projects', to: '/projects', end: false },
] as const;

export function Header({ transparentOverHero = false }: HeaderProps) {
  const { pathname } = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1025px)');
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleResize);
    return () => mediaQuery.removeEventListener('change', handleResize);
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const isMobile = window.matchMedia('(max-width: 1024px)').matches;
      const timeline = gsap.timeline({
        defaults: {
          ease: MOTION.ease.architectural,
        },
      });

      timeline.from('.site-header__brand', {
        y: 12,
        opacity: 0,
        duration: 0.75,
        clearProps: 'transform,opacity',
      });

      if (isMobile) {
        timeline.from(
          '.site-header__menu-toggle',
          {
            y: 8,
            opacity: 0,
            duration: 0.6,
            clearProps: 'transform,opacity',
          },
          '-=0.55',
        );
      } else {
        timeline
          .from(
            '.site-header__nav-text',
            {
              yPercent: 105,
              duration: 0.75,
              stagger: 0.075,
              clearProps: 'transform',
            },
            '-=0.5',
          )
          .from(
            '.site-header__cta',
            {
              y: 10,
              opacity: 0,
              duration: 0.65,
              clearProps: 'transform,opacity',
            },
            '-=0.45',
          );
      }

      timeline.from(
        '.site-header__divider',
        {
          scaleX: 0,
          duration: 0.85,
          clearProps: 'transform',
        },
        '-=0.65',
      );
    },
    { scope: headerRef },
  );

  const isTransparent = transparentOverHero && !isScrolled && !isMenuOpen;
  const headerClassName = [
    'site-header',
    isTransparent ? 'site-header--transparent' : 'site-header--solid',
    isMenuOpen ? 'site-header--menu-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header ref={headerRef} className={headerClassName}>
        <div className="site-header__inner">
          <Link
            to="/"
            className="site-header__brand"
            aria-label="AAKAR Buildcon — Home"
            onClick={() => setIsMenuOpen(false)}
          >
            <svg
              className="site-header__logo-mark"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M5 31L18 5L31 31"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
              <path
                d="M10.5 22.5H28.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
              <path
                d="M18 5V31"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeOpacity="0.45"
              />
            </svg>
            <span className="site-header__wordmark">
              <span className="site-header__wordmark-primary">AAKAR</span>
              <span className="site-header__wordmark-secondary">BUILDCON</span>
            </span>
          </Link>

          <nav className="site-header__nav" aria-label="Primary">
            <ul className="site-header__nav-list">
              {DESKTOP_NAV_ITEMS.map((item) => (
                <li key={item.to} className="site-header__nav-item">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `site-header__nav-link${isActive ? ' is-active' : ''}`
                    }
                  >
                    <span className="site-header__nav-mask">
                      <span className="site-header__nav-text">{item.label}</span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__actions">
            <Link to="/contact" className="site-header__cta">
              <span className="site-header__cta-label">Let&apos;s Build</span>
              <svg
                className="site-header__cta-arrow"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="square"
                />
              </svg>
            </Link>

            <button
              ref={toggleButtonRef}
              type="button"
              className="site-header__menu-toggle"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              <span className="site-header__menu-label">
                {isMenuOpen ? 'CLOSE' : 'MENU'}
              </span>
              <span className="site-header__hamburger" aria-hidden="true">
                <span className="site-header__hamburger-line site-header__hamburger-line--top" />
                <span className="site-header__hamburger-line site-header__hamburger-line--bottom" />
              </span>
            </button>
          </div>
        </div>

        <div className="site-header__divider" aria-hidden="true" />
      </header>

      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        returnFocusRef={toggleButtonRef}
      />
    </>
  );
}
