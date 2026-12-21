import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { getLenis } from '@/components/common/SmoothScroll';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import './Footer.css';

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
] as const;

const CONNECT_LINKS = [
  { label: 'Contact', to: '/contact' },
  { label: 'Start a Project', to: '/contact' },
] as const;

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const topTlRef = useRef<gsap.core.Timeline | null>(null);
  const navTlRef = useRef<gsap.core.Timeline | null>(null);
  const completedStagesRef = useRef({
    top: false,
    brand: false,
    grid: false,
    bottom: false,
  });

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 961px)',
          isTabletOrMobile: '(max-width: 960.98px)',
          isFinePointer: '(hover: hover) and (pointer: fine)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, isFinePointer, reduceMotion } =
            context.conditions ?? {};

          if (reduceMotion) {
            topTlRef.current = null;
            navTlRef.current = null;
            completedStagesRef.current = {
              top: true,
              brand: true,
              grid: true,
              bottom: true,
            };
            return;
          }

          // Stage 01: Opening metadata & divider
          if (!completedStagesRef.current.top) {
            topTlRef.current = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onComplete: () => {
                  completedStagesRef.current.top = true;
                },
                scrollTrigger: {
                  trigger: '.site-footer__top',
                  start: 'top 92%',
                  once: true,
                },
              })
              .from('.site-footer__top-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.site-footer__top-divider',
                {
                  scaleX: 0,
                  duration: 0.95,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // Stage 02 & 03: Monumental wordmark mask + BUILDCON subtitle
          if (!completedStagesRef.current.brand) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onComplete: () => {
                  completedStagesRef.current.brand = true;
                },
                scrollTrigger: {
                  trigger: '.site-footer__brand-block',
                  start: 'top 88%',
                  once: true,
                },
              })
              .from('.site-footer__wordmark-inner', {
                yPercent: 105,
                duration: 1.25,
                clearProps: 'transform',
              })
              .from(
                ['.site-footer__wordmark-sub', '.site-footer__wordmark-tagline'],
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.6,
                  stagger: 0.08,
                  clearProps: 'transform,opacity',
                },
                0.45,
              );
          }

          // Subtle scroll-linked wordmark motion (desktop fine-pointer only)
          if (isDesktop && isFinePointer) {
            gsap.fromTo(
              '.site-footer__wordmark-scroll',
              { y: 16 },
              {
                y: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: '.site-footer__brand-block',
                  start: 'top bottom',
                  end: 'bottom 75%',
                  scrub: 0.9,
                },
              },
            );
          }

          // Stage 04: Editorial navigation grid & dividers
          if (!completedStagesRef.current.grid) {
            navTlRef.current = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onComplete: () => {
                  completedStagesRef.current.grid = true;
                },
                scrollTrigger: {
                  trigger: '.site-footer__grid',
                  start: 'top 90%',
                  once: true,
                },
              })
              .from('.site-footer__grid-divider', {
                scaleX: 0,
                duration: 0.95,
                clearProps: 'transform',
              })
              .from(
                '.site-footer__col',
                {
                  y: 18,
                  opacity: 0,
                  duration: 0.65,
                  stagger: 0.1,
                  clearProps: 'transform,opacity',
                },
                0.12,
              );
          }

          // Stage 05: Closing copyright row
          if (!completedStagesRef.current.bottom) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onComplete: () => {
                  completedStagesRef.current.bottom = true;
                },
                scrollTrigger: {
                  trigger: '.site-footer__bottom',
                  start: 'top 96%',
                  once: true,
                },
              })
              .from('.site-footer__bottom-divider', {
                scaleX: 0,
                duration: 0.9,
                clearProps: 'transform',
              })
              .from(
                '.site-footer__bottom-item',
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.55,
                  stagger: 0.08,
                  clearProps: 'transform,opacity',
                },
                0.1,
              );
          }

          return () => {
            topTlRef.current = null;
            navTlRef.current = null;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: footerRef },
  );

  const handleTopFocus = () => {
    const tl = topTlRef.current;
    if (tl && tl.progress() < 1) {
      tl.progress(1);
    }
  };

  const handleNavFocus = () => {
    const tl = navTlRef.current;
    if (tl && tl.progress() < 1) {
      tl.progress(1);
    }
  };

  const handleBackToTop = () => {
    const reduced = prefersReducedMotion();
    const lenis = getLenis();

    if (lenis) {
      lenis.scrollTo(
        0,
        reduced ? { immediate: true, force: true } : { duration: 1.2, force: true },
      );
    } else {
      window.scrollTo({
        top: 0,
        behavior: reduced ? 'auto' : 'smooth',
      });
    }

    const mainEl = document.getElementById('main-content');
    mainEl?.focus({ preventScroll: true });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="container">
        <h2 className="visually-hidden">AAKAR Buildcon</h2>

        <div className="site-footer__top">
          <div className="site-footer__top-row">
            <p className="site-footer__top-item site-footer__brand-meta">
              <span className="site-footer__marker" aria-hidden="true" />
              <span>AAKAR BUILDCON — INDIA</span>
            </p>
            <button
              type="button"
              className="site-footer__top-item site-footer__back-to-top"
              onClick={handleBackToTop}
              onFocus={handleTopFocus}
            >
              <span>BACK TO TOP</span>
              <span className="site-footer__back-arrow" aria-hidden="true">
                ↑
              </span>
            </button>
          </div>
          <div className="site-footer__top-divider" aria-hidden="true" />
        </div>

        <div className="site-footer__brand-block" aria-hidden="true">
          <div className="site-footer__wordmark-scroll">
            <p className="site-footer__wordmark">
              <span className="site-footer__wordmark-mask">
                <span className="site-footer__wordmark-inner">AAKAR</span>
              </span>
            </p>
          </div>
          <div className="site-footer__wordmark-meta">
            <span className="site-footer__wordmark-sub">BUILDCON</span>
            <span className="site-footer__wordmark-tagline">
              Built with purpose.
            </span>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__grid-divider" aria-hidden="true" />

          <div className="site-footer__columns">
            <div className="site-footer__col site-footer__col--philosophy">
              <h3 className="site-footer__col-label">01 / OUR PHILOSOPHY</h3>
              <p className="site-footer__philosophy-heading">
                Building visions.
                <br />
                Shaping tomorrow.
              </p>
              <p className="site-footer__philosophy-pillars">
                Precision. Purpose. Progress.
              </p>
              <p className="site-footer__philosophy-copy">
                At AAKAR Buildcon, architectural intent and engineering
                discipline come together to shape spaces built for lasting
                purpose.
              </p>
            </div>

            <nav
              className="site-footer__col"
              aria-label="Footer navigation"
            >
              <h3 className="site-footer__col-label">02 / EXPLORE</h3>
              <ul className="site-footer__link-list">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="site-footer__link"
                      onFocus={handleNavFocus}
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="site-footer__col">
              <h3 className="site-footer__col-label">03 / CONNECT</h3>
              <ul className="site-footer__link-list">
                {CONNECT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="site-footer__link site-footer__link--arrow"
                      onFocus={handleNavFocus}
                    >
                      <span>{item.label}</span>
                      <svg
                        className="site-footer__arrow"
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
                  </li>
                ))}
              </ul>
              <p className="site-footer__location">India</p>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <div className="site-footer__bottom-divider" aria-hidden="true" />
          <div className="site-footer__bottom-row">
            <p className="site-footer__bottom-item site-footer__copyright">
              &copy; {currentYear} AAKAR Buildcon. All rights reserved.
            </p>
            <p className="site-footer__bottom-item site-footer__closing-tag">
              BUILT FOR TOMORROW.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
