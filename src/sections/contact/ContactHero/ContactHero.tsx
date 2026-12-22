import { type MouseEvent, useRef } from 'react';
import { scrollToProjectInquirySection } from '@/sections/contact/ContactInquiry/ContactInquiry';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import { ContactHeroGraphic } from './ContactHeroGraphic';
import './ContactHero.css';

/*
 * Proposed prototype content pending business-owner approval.
 */

export function ContactHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const animStateRef = useRef<'idle' | 'running' | 'completed'>('idle');

  const handleScrollToInquiry = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (window.location.hash !== '#project-inquiry') {
      window.history.pushState(null, '', '#project-inquiry');
    }
    scrollToProjectInquirySection();
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const topRule = section.querySelector('.ch-top__rule');
      const metaItems = section.querySelectorAll('.ch-top__meta-item');
      const headlineInners = section.querySelectorAll('.ch-headline__inner');
      const copyEl = section.querySelector('.ch-copy');
      const detailEl = section.querySelector('.ch-detail');
      const scrollCue = section.querySelector('.ch-scroll');

      const datumGroup = section.querySelector('.ch-datum');
      const assemblyGroup = section.querySelector('.ch-assembly');
      const plinthGroup = section.querySelector('.ch-plinth');
      const verticalsGroup = section.querySelector('.ch-verticals');
      const roofGroup = section.querySelector('.ch-roof');
      const depthGroup = section.querySelector('.ch-depth');
      const accentsGroup = section.querySelector('.ch-accents');

      const applyCompletedEntrance = () => {
        if (topRule) gsap.set(topRule, { scaleX: 1, clearProps: 'transform' });
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (detailEl) gsap.set(detailEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (scrollCue) gsap.set(scrollCue, { opacity: 1, y: 0, clearProps: 'transform,opacity' });

        [datumGroup, plinthGroup, verticalsGroup, roofGroup, depthGroup, accentsGroup].forEach(
          (el) => {
            if (el) gsap.set(el, { opacity: 1, y: 0, clipPath: 'none', clearProps: 'transform,opacity,clipPath' });
          }
        );

        animStateRef.current = 'completed';
      };

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1025px)',
          isTabletOrMobile: '(max-width: 1024px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};

          if (reduceMotion || prefersReducedMotion()) {
            applyCompletedEntrance();
            return;
          }

          if (animStateRef.current === 'completed') {
            applyCompletedEntrance();
          } else {
            // Initial Entrance States
            if (topRule) gsap.set(topRule, { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(metaItems, { opacity: 0, y: 12 });
            gsap.set(headlineInners, { yPercent: 108, willChange: 'transform' });
            if (copyEl) gsap.set(copyEl, { opacity: 0, y: 16 });
            if (detailEl) gsap.set(detailEl, { opacity: 0, y: 12 });
            if (scrollCue) gsap.set(scrollCue, { opacity: 0, y: 12 });

            if (datumGroup) gsap.set(datumGroup, { opacity: 0 });
            if (plinthGroup) gsap.set(plinthGroup, { opacity: 0, y: 14 });
            if (verticalsGroup) gsap.set(verticalsGroup, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
            if (roofGroup) gsap.set(roofGroup, { opacity: 0, y: -12 });
            if (depthGroup) gsap.set(depthGroup, { opacity: 0 });
            if (accentsGroup) gsap.set(accentsGroup, { opacity: 0 });

            animStateRef.current = 'running';

            // Primary Coordinated Architectural Entrance (~1.80s)
            const tl = gsap.timeline({
              onComplete: applyCompletedEntrance,
            });

            // Sequence A — Editorial Registration (0.00s – 0.50s)
            if (topRule) {
              tl.to(topRule, { scaleX: 1, duration: 0.5, ease: MOTION.ease.architectural }, 0);
            }
            tl.to(
              metaItems,
              { opacity: 1, y: 0, duration: 0.42, stagger: 0.08, ease: MOTION.ease.architectural },
              0.06
            );

            // Sequence B — Typography Assembly (0.12s – 0.95s)
            tl.to(
              headlineInners,
              { yPercent: 0, duration: 0.72, stagger: 0.12, ease: MOTION.ease.architectural },
              0.12
            );

            // Sequence C — Spatial Architectural Formation (0.20s – 1.65s)
            if (datumGroup) {
              tl.to(datumGroup, { opacity: 1, duration: 0.45, ease: 'power1.out' }, 0.2);
            }
            if (plinthGroup) {
              tl.to(plinthGroup, { opacity: 1, y: 0, duration: 0.52, ease: MOTION.ease.architectural }, 0.34);
            }
            if (verticalsGroup) {
              tl.to(
                verticalsGroup,
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.62, ease: MOTION.ease.architectural },
                0.54
              );
            }
            if (roofGroup) {
              tl.to(roofGroup, { opacity: 1, y: 0, duration: 0.6, ease: MOTION.ease.architectural }, 0.78);
            }
            if (depthGroup) {
              tl.to(depthGroup, { opacity: 1, duration: 0.48, ease: 'power1.out' }, 1.04);
            }
            if (accentsGroup) {
              tl.to(accentsGroup, { opacity: 1, duration: 0.42, ease: 'power1.out' }, 1.24);
            }

            // Sequence D — Narrative Introduction (0.62s – 1.35s)
            if (copyEl) {
              tl.to(copyEl, { opacity: 1, y: 0, duration: 0.58, ease: MOTION.ease.architectural }, 0.62);
            }
            if (detailEl) {
              tl.to(detailEl, { opacity: 1, y: 0, duration: 0.52, ease: MOTION.ease.architectural }, 0.84);
            }

            // Sequence E — Scroll Invitation (1.15s – 1.80s)
            if (scrollCue) {
              tl.to(scrollCue, { opacity: 1, y: 0, duration: 0.65, ease: MOTION.ease.architectural }, 1.15);
            }
          }

          // Coherent Scroll-Driven Architectural Motion (Desktop only — moves entire .ch-assembly together)
          if (isDesktop && assemblyGroup) {
            const scrollTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });

            scrollTl.to(assemblyGroup, { y: -14, x: 8, ease: 'none', duration: 1 }, 0);
          }
        }
      );

      return () => {
        if (animStateRef.current === 'running') {
          animStateRef.current = 'completed';
        }
        gsap.set(headlineInners, { clearProps: 'willChange' });
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="contact-hero"
      aria-labelledby="contact-hero-heading"
    >
      <div className="container">
        {/* Top Editorial Registration Row */}
        <header className="ch-top">
          <div className="ch-top__meta-row">
            <span className="ch-top__meta-item ch-top__meta-index">
              <span className="ch-top__meta-dot" aria-hidden="true" />
              01 / THE CONVERSATION
            </span>
            <span className="ch-top__meta-item ch-top__meta-tag">
              VISION / INTENT / POSSIBILITY
            </span>
          </div>
          <div className="ch-top__rule" aria-hidden="true" />
        </header>

        {/* Integrated Asymmetric Architectural Grid (DOM order matches mobile reading sequence) */}
        <div className="ch-grid">
          <div className="ch-headline-wrap">
            <h1 id="contact-hero-heading" className="ch-headline">
              <span className="ch-headline__line">
                <span className="ch-headline__inner">Let&apos;s build</span>
              </span>
              <span className="ch-headline__line">
                <span className="ch-headline__inner ch-headline__inner--accent">
                  what&apos;s next.
                </span>
              </span>
            </h1>
          </div>

          <p className="ch-copy">
            Every meaningful project begins with a conversation. Tell us what you envision, and
            let&apos;s explore what we can build together.
          </p>

          <figure className="ch-graphic">
            <div className="ch-graphic__canvas">
              <ContactHeroGraphic />
            </div>
          </figure>

          <div className="ch-footer">
            <p className="ch-detail">FROM THE FIRST IDEA / TO THE FINAL FORM</p>

            <a
              href="#project-inquiry"
              className="ch-scroll"
              onClick={handleScrollToInquiry}
            >
              <span className="ch-scroll__label">Start a conversation</span>
              <span className="ch-scroll__arrow" aria-hidden="true">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7 2V12M7 12L3 8M7 12L11 8"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
