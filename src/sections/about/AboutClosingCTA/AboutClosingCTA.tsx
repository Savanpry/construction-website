import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './AboutClosingCTA.css';

// Proposed prototype brand copy — confirm final copy with business.
export function AboutClosingCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const startedRef = useRef({
    header: false,
    headline: false,
    body: false,
    signature: false,
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          if (reduceMotion) {
            startedRef.current = {
              header: true,
              headline: true,
              body: true,
              signature: true,
            };
            return;
          }

          // A & B. Metadata & Top Divider
          if (!startedRef.current.header) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.header = true;
                },
                scrollTrigger: {
                  trigger: '.about-closing-cta__header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-closing-cta__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-closing-cta__divider',
                {
                  scaleX: 0,
                  duration: 0.95,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // C. Eyebrow & Masked Headline Reveal
          if (!startedRef.current.headline) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.headline = true;
                },
                scrollTrigger: {
                  trigger: '.about-closing-cta__intro',
                  start: 'top 84%',
                  once: true,
                },
              })
              .from('.about-closing-cta__eyebrow', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-closing-cta__headline-line',
                {
                  yPercent: 105,
                  duration: 0.95,
                  stagger: 0.16,
                  clearProps: 'transform',
                },
                0.08,
              );
          }

          // D & E. Supporting Copy & Primary CTA Entrance
          if (!startedRef.current.body) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.body = true;
                },
                scrollTrigger: {
                  trigger: '.about-closing-cta__action-col',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-closing-cta__copy', {
                y: 16,
                opacity: 0,
                duration: 0.7,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-closing-cta__button',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.7,
                  clearProps: 'transform,opacity',
                },
                0.14,
              );
          }

          // F. Closing Brand Signature & Final Architectural Divider
          if (!startedRef.current.signature) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.signature = true;
                },
                scrollTrigger: {
                  trigger: '.about-closing-cta__signature',
                  start: 'top 90%',
                  once: true,
                },
              })
              .from('.about-closing-cta__signature', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-closing-cta__end-rule',
                {
                  scaleX: 0,
                  duration: 0.9,
                  clearProps: 'transform',
                },
                0.1,
              );
          }
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-closing-cta"
      aria-labelledby="about-closing-cta-heading"
    >
      <div className="container">
        <div className="about-closing-cta__header">
          <div className="about-closing-cta__meta">
            <p className="about-closing-cta__meta-item about-closing-cta__meta-label">
              <span className="about-closing-cta__marker" aria-hidden="true" />
              <span>07 / THE NEXT STEP</span>
            </p>
            <p className="about-closing-cta__meta-item about-closing-cta__meta-tag">
              VISION / POSSIBILITY / ACTION
            </p>
          </div>
          <div className="about-closing-cta__divider" aria-hidden="true" />
        </div>

        <div className="about-closing-cta__intro">
          <p className="about-closing-cta__eyebrow">
            LET&rsquo;S BUILD SOMETHING MEANINGFUL
          </p>
          <h2
            id="about-closing-cta-heading"
            className="about-closing-cta__headline"
          >
            <span className="about-closing-cta__headline-mask">
              <span className="about-closing-cta__headline-line">
                Every great structure
              </span>
            </span>
            <span className="about-closing-cta__headline-mask">
              <span className="about-closing-cta__headline-line about-closing-cta__headline-accent">
                begins with a conversation.
              </span>
            </span>
          </h2>
        </div>

        <div className="about-closing-cta__body-row">
          <div className="about-closing-cta__action-col">
            <p className="about-closing-cta__copy">
              From the first idea to the final detail, meaningful construction
              begins with a shared understanding of what is possible.
            </p>

            <Link to="/contact" className="about-closing-cta__button">
              <span className="about-closing-cta__button-label">
                Discuss Your Project
              </span>
              <svg
                className="about-closing-cta__arrow"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2 10L10 2M10 2H4M10 2V8"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </Link>
          </div>

          <div className="about-closing-cta__signature">
            <p className="about-closing-cta__sig-name">AAKAR BUILDCON</p>
            <p className="about-closing-cta__sig-tagline">
              BUILDING VISIONS. SHAPING TOMORROW.
            </p>
          </div>
        </div>

        <div className="about-closing-cta__end-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
