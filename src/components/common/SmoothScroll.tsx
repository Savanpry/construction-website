import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '@/utils/gsap';

let activeLenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return activeLenis;
}

export function SmoothScroll() {
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    const destroyLenis = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
        lenis = null;
      }
      lenisRef.current = null;
      activeLenis = null;
    };

    const initLenis = () => {
      destroyLenis();
      if (mediaQuery.matches) return;

      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.09,
        smoothWheel: true,
      });

      lenisRef.current = lenis;
      activeLenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    };

    initLenis();

    const handlePreferenceChange = () => {
      initLenis();
    };

    mediaQuery.addEventListener('change', handlePreferenceChange);

    let isUnmounted = false;
    document.fonts?.ready
      .then(() => {
        if (!isUnmounted) {
          ScrollTrigger.refresh();
        }
      })
      .catch(() => {});

    return () => {
      isUnmounted = true;
      mediaQuery.removeEventListener('change', handlePreferenceChange);
      destroyLenis();
    };
  }, []);

  useLayoutEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
