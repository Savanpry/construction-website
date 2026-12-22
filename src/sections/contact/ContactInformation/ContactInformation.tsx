import { type MouseEvent, useEffect, useRef } from 'react';
import { scrollToProjectInquirySection } from '@/sections/contact/ContactInquiry/ContactInquiry';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import { ContactConnectionGraphic } from './ContactConnectionGraphic';
import './ContactInformation.css';

/*
 * Proposed prototype content pending business-owner approval.
 * No verified business email address, telephone number, or street address has been supplied.
 * Unverified details are explicitly disclosed as pending verification.
 */

export function ContactInformation() {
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

  const handleInquiryLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (window.location.hash !== '#project-inquiry') {
      window.history.pushState(null, '', '#project-inquiry');
    }
    scrollToProjectInquirySection();
  };

  // Resolve active timeline immediately if reduced-motion is enabled mid-assembly
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      if (mql.matches && tlRef.current) {
        tlRef.current.progress(1);
        completeFnRef.current?.();
      }
    };
    mql.addEventListener('change', onMotionChange);
    return () => mql.removeEventListener('change', onMotionChange);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const topRule = section.querySelector('.ci-info__rule');
      const metaItems = section.querySelectorAll('.ci-info__meta-item');
      const headlineInners = section.querySelectorAll('.ci-info__headline-inner');
      const copyEl = section.querySelector('.ci-info__copy');

      const datumGroup = section.querySelector('.cc-datum');
      const foundationGroup = section.querySelector('.cc-foundation');
      const verticalsGroup = section.querySelector('.cc-verticals');
      const bridgeGroup = section.querySelector('.cc-bridge');
      const depthGroup = section.querySelector('.cc-depth');
      const nodesGroup = section.querySelector('.cc-nodes');
      const annotationsGroup = section.querySelector('.cc-annotations');

      const rowRules = section.querySelectorAll('.ci-dir__rule');
      const rowContents = section.querySelectorAll('.ci-dir__content');
      const closingRule = section.querySelector('.ci-info__closing-rule');
      const closingText = section.querySelector('.ci-info__closing-text');

      const applyCompleted = () => {
        gsap.killTweensOf([
          topRule,
          ...metaItems,
          ...headlineInners,
          copyEl,
          datumGroup,
          foundationGroup,
          verticalsGroup,
          bridgeGroup,
          depthGroup,
          nodesGroup,
          annotationsGroup,
          ...rowRules,
          ...rowContents,
          closingRule,
          closingText,
        ]);
        if (topRule) gsap.set(topRule, { scaleX: 1, clearProps: 'transform' });
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });

        [datumGroup, foundationGroup, verticalsGroup, bridgeGroup, depthGroup, nodesGroup, annotationsGroup].forEach(
          (el) => {
            if (el) {
              gsap.set(el, {
                opacity: 1,
                y: 0,
                clipPath: 'none',
                clearProps: 'transform,opacity,clipPath',
              });
            }
          }
        );

        gsap.set(rowRules, { scaleX: 1, clearProps: 'transform' });
        gsap.set(rowContents, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (closingRule) gsap.set(closingRule, { scaleX: 1, clearProps: 'transform' });
        if (closingText) gsap.set(closingText, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        animStateRef.current = 'completed';
      };

      completeFnRef.current = applyCompleted;

      const mm = gsap.matchMedia();

      mm.add(
        {
          standard: '(min-width: 1px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          if (
            reduceMotion ||
            prefersReducedMotion() ||
            animStateRef.current === 'completed' ||
            (section.contains(document.activeElement) && document.activeElement !== document.body)
          ) {
            applyCompleted();
            return;
          }

          if (topRule) gsap.set(topRule, { scaleX: 0, transformOrigin: 'left center' });
          gsap.set(metaItems, { opacity: 0, y: 12 });
          gsap.set(headlineInners, { yPercent: 108 });
          if (copyEl) gsap.set(copyEl, { opacity: 0, y: 14 });

          if (datumGroup) gsap.set(datumGroup, { opacity: 0 });
          if (foundationGroup) gsap.set(foundationGroup, { opacity: 0, y: 12 });
          if (verticalsGroup) gsap.set(verticalsGroup, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
          if (bridgeGroup) gsap.set(bridgeGroup, { opacity: 0, y: -10 });
          if (depthGroup) gsap.set(depthGroup, { opacity: 0 });
          if (nodesGroup) gsap.set(nodesGroup, { opacity: 0 });
          if (annotationsGroup) gsap.set(annotationsGroup, { opacity: 0 });

          gsap.set(rowRules, { scaleX: 0, transformOrigin: 'left center' });
          gsap.set(rowContents, { opacity: 0, y: 12 });
          if (closingRule) gsap.set(closingRule, { scaleX: 0, transformOrigin: 'left center' });
          if (closingText) gsap.set(closingText, { opacity: 0, y: 10 });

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
            onComplete: applyCompleted,
          });
          tlRef.current = tl;

          // Sequence A — Editorial Registration (0.00s – 0.50s)
          if (topRule) {
            tl.to(topRule, { scaleX: 1, duration: 0.5, ease: MOTION.ease.architectural }, 0);
          }
          tl.to(
            metaItems,
            { opacity: 1, y: 0, duration: 0.42, stagger: 0.08, ease: MOTION.ease.architectural },
            0.06
          );

          // Sequence B — Typography (0.10s – 0.95s)
          tl.to(
            headlineInners,
            { yPercent: 0, duration: 0.72, stagger: 0.12, ease: MOTION.ease.architectural },
            0.1
          );
          if (copyEl) {
            tl.to(copyEl, { opacity: 1, y: 0, duration: 0.55, ease: MOTION.ease.architectural }, 0.36);
          }

          // Sequence C — Architectural Assembly (0.25s – 1.65s)
          if (datumGroup) {
            tl.to(datumGroup, { opacity: 1, duration: 0.38, ease: 'power1.out' }, 0.25);
          }
          if (foundationGroup) {
            tl.to(foundationGroup, { opacity: 1, y: 0, duration: 0.46, ease: MOTION.ease.architectural }, 0.38);
          }
          if (verticalsGroup) {
            tl.to(
              verticalsGroup,
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.58, ease: MOTION.ease.architectural },
              0.56
            );
          }
          if (bridgeGroup) {
            tl.to(bridgeGroup, { opacity: 1, y: 0, duration: 0.5, ease: MOTION.ease.architectural }, 0.82);
          }
          if (depthGroup) {
            tl.to(depthGroup, { opacity: 1, duration: 0.42, ease: 'power1.out' }, 1.06);
          }
          if (nodesGroup) {
            tl.to(nodesGroup, { opacity: 1, duration: 0.38, ease: 'power1.out' }, 1.24);
          }
          if (annotationsGroup) {
            tl.to(annotationsGroup, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 1.32);
          }

          // Sequence D — Contact Directory (0.65s – 1.55s)
          tl.to(
            rowRules,
            { scaleX: 1, duration: 0.52, stagger: 0.1, ease: MOTION.ease.architectural },
            0.65
          );
          tl.to(
            rowContents,
            { opacity: 1, y: 0, duration: 0.48, stagger: 0.1, ease: MOTION.ease.architectural },
            0.76
          );

          // Sequence E — Closing Registration (1.35s – 1.90s)
          if (closingRule) {
            tl.to(closingRule, { scaleX: 1, duration: 0.45, ease: MOTION.ease.architectural }, 1.35);
          }
          if (closingText) {
            tl.to(closingText, { opacity: 1, y: 0, duration: 0.45, ease: MOTION.ease.architectural }, 1.45);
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
      className="contact-information"
      aria-labelledby="contact-information-heading"
      onFocus={handleFocusWithin}
    >
      <div className="container">
        {/* Upper Editorial Header */}
        <header className="ci-info__top">
          <div className="ci-info__meta-row">
            <span className="ci-info__meta-item ci-info__meta-index">
              <span className="ci-info__meta-dot" aria-hidden="true" />
              03 / DIRECT CONNECTION
            </span>
            <span className="ci-info__meta-item ci-info__meta-tag">
              AAKAR / INDIA
            </span>
          </div>
          <div className="ci-info__rule" aria-hidden="true" />

          <div className="ci-info__header-grid">
            <h2 id="contact-information-heading" className="ci-info__headline">
              <span className="ci-info__headline-line">
                <span className="ci-info__headline-inner">Built on</span>
              </span>
              <span className="ci-info__headline-line">
                <span className="ci-info__headline-inner ci-info__headline-inner--accent">
                  connection.
                </span>
              </span>
            </h2>

            <p className="ci-info__copy">
              Every meaningful relationship begins with a conversation. Let&apos;s explore what we
              can build together.
            </p>
          </div>
        </header>

        {/* Lower Architectural Composition: DOM order Directory -> Graphic; Desktop Grid Artwork Left / Directory Right */}
        <div className="ci-info__lower">
          <div className="ci-dir" role="list" aria-label="Contact directory">
            {/* Row 01 — Project Inquiries */}
            <div className="ci-dir__row" role="listitem">
              <div className="ci-dir__rule" aria-hidden="true" />
              <div className="ci-dir__content">
                <span className="ci-dir__num">01</span>
                <div className="ci-dir__body">
                  <h3 className="ci-dir__title">Project Inquiries</h3>
                  <p className="ci-dir__desc">
                    Initiate a structured project briefing to share your site, scope, and vision.
                  </p>
                  <a
                    href="#project-inquiry"
                    className="ci-dir__link"
                    onClick={handleInquiryLinkClick}
                  >
                    <span>Return to project briefing</span>
                    <span className="ci-dir__link-arrow" aria-hidden="true">
                      ↑
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Row 02 — General Correspondence */}
            <div className="ci-dir__row" role="listitem">
              <div className="ci-dir__rule" aria-hidden="true" />
              <div className="ci-dir__content">
                <span className="ci-dir__num">02</span>
                <div className="ci-dir__body">
                  <h3 className="ci-dir__title">General Correspondence</h3>
                  <p className="ci-dir__desc">
                    Studio email and telephone details — pending business verification.
                  </p>
                </div>
              </div>
            </div>

            {/* Row 03 — Based in India */}
            <div className="ci-dir__row" role="listitem">
              <div className="ci-dir__rule" aria-hidden="true" />
              <div className="ci-dir__content">
                <span className="ci-dir__num">03</span>
                <div className="ci-dir__body">
                  <h3 className="ci-dir__title">Based in India</h3>
                  <p className="ci-dir__desc">
                    AAKAR Buildcon, India. Specific studio address pending verification.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <figure className="ci-info__graphic">
            <div className="ci-conn__canvas">
              <ContactConnectionGraphic />
            </div>
            <figcaption className="ci-conn__caption">
              CONCEPTUAL ARCHITECTURAL ILLUSTRATION — NOT A MAP
            </figcaption>
          </figure>
        </div>

        {/* Closing Registration */}
        <div className="ci-info__closing">
          <div className="ci-info__closing-rule" aria-hidden="true" />
          <p className="ci-info__closing-text">PEOPLE. PURPOSE. POSSIBILITY.</p>
        </div>
      </div>
    </section>
  );
}
