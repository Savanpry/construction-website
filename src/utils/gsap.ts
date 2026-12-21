import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

gsap.defaults({
  ease: 'power3.out',
  duration: 0.9,
});

export const MOTION = {
  ease: {
    architectural: 'power3.out',
    reveal: 'expo.out',
    scrub: 'none',
  },
  duration: {
    fast: 0.35,
    base: 0.85,
    reveal: 1.1,
  },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap, ScrollTrigger, useGSAP };
