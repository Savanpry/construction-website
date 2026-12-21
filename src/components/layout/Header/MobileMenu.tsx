import { useEffect, useRef, type RefObject } from 'react';
import { NavLink } from 'react-router-dom';
import { getLenis } from '@/components/common/SmoothScroll';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import './MobileMenu.css';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

const MOBILE_NAV_ITEMS = [
  { index: '01', label: 'Home', to: '/', end: true },
  { index: '02', label: 'About Us', to: '/about', end: false },
  { index: '03', label: 'Services', to: '/services', end: false },
  { index: '04', label: 'Projects', to: '/projects', end: false },
  { index: '05', label: 'Contact', to: '/contact', end: false },
] as const;

export function MobileMenu({ isOpen, onClose, returnFocusRef }: MobileMenuProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpenRef = useRef(false);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: MOTION.ease.architectural },
        onReverseComplete: () => {
          gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
        },
      });

      tl.set(overlay, { visibility: 'visible', pointerEvents: 'auto' })
        .fromTo(
          overlay,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72 },
        )
        .fromTo(
          '.mobile-menu__divider',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, stagger: 0.05 },
          '-=0.45',
        )
        .fromTo(
          '.mobile-menu__link-inner',
          { yPercent: 105 },
          { yPercent: 0, duration: 0.65, stagger: 0.06 },
          '-=0.45',
        )
        .fromTo(
          '.mobile-menu__footer',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 },
          '-=0.3',
        );

      timelineRef.current = tl;

      return () => {
        tl.kill();
        timelineRef.current = null;
      };
    },
    { scope: overlayRef },
  );

  useEffect(() => {
    const overlay = overlayRef.current;
    const tl = timelineRef.current;
    const lenis = getLenis();

    if (isOpen) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';

      if (overlay) {
        gsap.set(overlay, { visibility: 'visible', pointerEvents: 'auto' });
      }

      if (prefersReducedMotion()) {
        if (overlay) {
          gsap.set(overlay, { clipPath: 'inset(0% 0% 0% 0%)' });
          gsap.set('.mobile-menu__divider', { scaleX: 1 });
          gsap.set('.mobile-menu__link-inner', { yPercent: 0 });
          gsap.set('.mobile-menu__footer', { y: 0, opacity: 1 });
        }
      } else {
        tl?.play();
      }

      firstLinkRef.current?.focus({ preventScroll: true });
      wasOpenRef.current = true;
    } else {
      lenis?.start();
      document.body.style.overflow = '';

      if (prefersReducedMotion()) {
        if (overlay) {
          gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
        }
      } else if (wasOpenRef.current) {
        tl?.reverse();
      }

      if (wasOpenRef.current) {
        returnFocusRef.current?.focus({ preventScroll: true });
        wasOpenRef.current = false;
      }
    }
  }, [isOpen, returnFocusRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !overlayRef.current) return;

      const focusable = Array.from(
        overlayRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ),
      );

      if (returnFocusRef.current) {
        focusable.unshift(returnFocusRef.current);
      }

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, returnFocusRef]);

  useEffect(() => {
    return () => {
      getLenis()?.start();
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      id="mobile-navigation"
      ref={overlayRef}
      className="mobile-menu"
      aria-hidden={!isOpen}
      data-lenis-prevent
    >
      <div className="mobile-menu__container">
        <nav className="mobile-menu__nav" aria-label="Mobile Navigation">
          <ul className="mobile-menu__list">
            {MOBILE_NAV_ITEMS.map((item, idx) => (
              <li key={item.to} className="mobile-menu__item">
                <div className="mobile-menu__divider" aria-hidden="true" />
                <NavLink
                  ref={idx === 0 ? firstLinkRef : undefined}
                  to={item.to}
                  end={item.end}
                  tabIndex={isOpen ? 0 : -1}
                  className={({ isActive }) =>
                    `mobile-menu__link${isActive ? ' is-active' : ''}`
                  }
                  onClick={onClose}
                >
                  <span className="mobile-menu__link-mask">
                    <span className="mobile-menu__link-inner">
                      <span className="mobile-menu__index">{item.index}</span>
                      <span className="mobile-menu__label">{item.label}</span>
                    </span>
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mobile-menu__divider" aria-hidden="true" />
        </nav>

        <div className="mobile-menu__footer">
          <p className="mobile-menu__tagline">Building Visions. Shaping Tomorrow.</p>
        </div>
      </div>
    </div>
  );
}
