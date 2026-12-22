import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import './ProjectsClosingCTA.css';

/*
 * Proposed prototype content pending business-owner approval.
 */

export function ProjectsClosingCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const animStateRef = useRef<'idle' | 'running' | 'completed'>('idle');
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const completeFnRef = useRef<(() => void) | null>(null);

  const handleFocusWithin = () => {
    if (animStateRef.current !== 'completed') {
      tlRef.current?.scrollTrigger?.kill();
      tlRef.current?.kill();
      tlRef.current = null;
      completeFnRef.current?.();
    }
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const topRule = section.querySelector('.pc-cta__rule--top');
      const metaItems = section.querySelectorAll('.pc-cta__meta-item');
      const headlineInners = section.querySelectorAll('.pc-cta__line-inner');
      const copyEl = section.querySelector('.pc-cta__copy');
      const buttonEl = section.querySelector('.pc-cta__button');
      const arrowEl = section.querySelector('.pc-cta__arrow-circle');
      const bottomRule = section.querySelector('.pc-cta__rule--bottom');
      const signatureEl = section.querySelector('.pc-cta__signature');

      const applyCompletedState = () => {
        gsap.killTweensOf([
          topRule,
          ...metaItems,
          ...headlineInners,
          copyEl,
          buttonEl,
          arrowEl,
          bottomRule,
          signatureEl,
        ]);
        if (topRule) gsap.set(topRule, { scaleX: 1, clearProps: 'transform' });
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (buttonEl) gsap.set(buttonEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (arrowEl) gsap.set(arrowEl, { opacity: 1, scale: 1, clearProps: 'transform,opacity' });
        if (bottomRule) gsap.set(bottomRule, { scaleX: 1, clearProps: 'transform' });
        if (signatureEl) gsap.set(signatureEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        animStateRef.current = 'completed';
      };

      completeFnRef.current = applyCompletedState;

      const mm = gsap.matchMedia();

      mm.add(
        {
          standard: '(min-width: 1px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          if (reduceMotion || prefersReducedMotion() || animStateRef.current === 'completed') {
            applyCompletedState();
            return;
          }

          // Initial hidden states before scroll trigger
          if (topRule) gsap.set(topRule, { scaleX: 0, transformOrigin: 'left center' });
          gsap.set(metaItems, { opacity: 0, y: 12 });
          gsap.set(headlineInners, { yPercent: 108 });
          if (copyEl) gsap.set(copyEl, { opacity: 0, y: 16 });
          if (buttonEl) gsap.set(buttonEl, { opacity: 0, y: 14 });
          if (arrowEl) gsap.set(arrowEl, { opacity: 0, scale: 0.88 });
          if (bottomRule) gsap.set(bottomRule, { scaleX: 0, transformOrigin: 'left center' });
          if (signatureEl) gsap.set(signatureEl, { opacity: 0, y: 10 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true,
              onEnter: () => {
                animStateRef.current = 'running';
                gsap.set(headlineInners, { willChange: 'transform' });
              },
            },
            onComplete: applyCompletedState,
          });
          tlRef.current = tl;

          // Stage A — Structural Introduction (0.00s – 0.45s)
          if (topRule) {
            tl.to(
              topRule,
              { scaleX: 1, duration: 0.65, ease: MOTION.ease.architectural },
              0
            );
          }
          tl.to(
            metaItems,
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: MOTION.ease.architectural },
            0.06
          );

          // Stage B — Editorial Headline (0.16s – 0.90s)
          tl.to(
            headlineInners,
            { yPercent: 0, duration: 0.72, stagger: 0.11, ease: MOTION.ease.architectural },
            0.16
          );

          // Stage C — Supporting Content & CTA (0.55s – 1.15s)
          if (copyEl) {
            tl.to(
              copyEl,
              { opacity: 1, y: 0, duration: 0.55, ease: MOTION.ease.architectural },
              0.55
            );
          }
          if (buttonEl) {
            tl.to(
              buttonEl,
              { opacity: 1, y: 0, duration: 0.55, ease: MOTION.ease.architectural },
              0.68
            );
          }
          if (arrowEl) {
            tl.to(
              arrowEl,
              { opacity: 1, scale: 1, duration: 0.5, ease: MOTION.ease.architectural },
              0.76
            );
          }

          // Stage D — Closing Detail (0.85s – 1.35s)
          if (bottomRule) {
            tl.to(
              bottomRule,
              { scaleX: 1, duration: 0.5, ease: MOTION.ease.architectural },
              0.85
            );
          }
          if (signatureEl) {
            tl.to(
              signatureEl,
              { opacity: 1, y: 0, duration: 0.45, ease: MOTION.ease.architectural },
              0.92
            );
          }
        }
      );

      return () => {
        if (animStateRef.current === 'running') {
          animStateRef.current = 'completed';
        }
        tlRef.current = null;
        completeFnRef.current = null;
        gsap.set(headlineInners, { clearProps: 'willChange' });
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="projects-closing-cta"
      aria-labelledby="projects-closing-heading"
      onFocus={handleFocusWithin}
    >
      <div className="container">
        {/* Stage A — Structural Introduction */}
        <div className="pc-cta__top">
          <div className="pc-cta__meta-row">
            <span className="pc-cta__meta-item pc-cta__meta-index">
              <span className="pc-cta__meta-dot" aria-hidden="true" />
              05 / THE NEXT PROJECT
            </span>
            <span className="pc-cta__meta-item pc-cta__meta-tag">
              PROJECT INQUIRY
            </span>
          </div>
          <div className="pc-cta__rule pc-cta__rule--top" aria-hidden="true" />
        </div>

        {/* Stage B — Oversized Editorial Headline */}
        <div className="pc-cta__main">
          <h2 id="projects-closing-heading" className="pc-cta__headline">
            <span className="pc-cta__line">
              <span className="pc-cta__line-inner">Every landmark</span>
            </span>
            <span className="pc-cta__line">
              <span className="pc-cta__line-inner">begins with</span>
            </span>
            <span className="pc-cta__line">
              <span className="pc-cta__line-inner pc-cta__line-inner--accent">
                a conversation.
              </span>
            </span>
          </h2>

          {/* Stage C — Asymmetric Secondary Composition */}
          <div className="pc-cta__secondary">
            <p className="pc-cta__copy">
              From the first idea to the final detail, let&apos;s explore what we can build together.
            </p>

            <div className="pc-cta__action-wrap">
              <Link to="/contact" className="pc-cta__button" onFocus={handleFocusWithin}>
                <span className="pc-cta__button-label">Discuss Your Project</span>
                <span className="pc-cta__arrow-circle" aria-hidden="true">
                  <svg
                    className="pc-cta__arrow-icon"
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4.5 13.5L13.5 4.5M13.5 4.5H6.5M13.5 4.5V11.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Stage D — Closing Editorial Detail */}
        <div className="pc-cta__closing">
          <div className="pc-cta__rule pc-cta__rule--bottom" aria-hidden="true" />
          <p className="pc-cta__signature">VISION. PRECISION. EXECUTION.</p>
        </div>
      </div>
    </section>
  );
}
