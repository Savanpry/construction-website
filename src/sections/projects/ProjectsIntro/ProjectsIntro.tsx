import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './ProjectsIntro.css';

/*
 * Proposed prototype content pending business-owner approval.
 * Conceptual architectural typologies — not verified AAKAR BUILDCON service sectors or completed project records.
 */

type AnimationState = 'idle' | 'running' | 'completed';

const TYPOLOGY_INDEX = [
  {
    index: '01',
    title: 'Residential',
    descriptor: 'Living / Privacy / Everyday experience',
  },
  {
    index: '02',
    title: 'Commercial',
    descriptor: 'Function / Movement / Adaptability',
  },
  {
    index: '03',
    title: 'Institutional',
    descriptor: 'Community / Purpose / Shared environments',
  },
  {
    index: '04',
    title: 'Industrial',
    descriptor: 'Structure / Efficiency / Operational needs',
  },
] as const;

export function ProjectsIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const introStateRef = useRef<AnimationState>('idle');
  const disclosureStateRef = useRef<AnimationState>('idle');
  const itemStatesRef = useRef<Record<string, AnimationState>>({
    '01': 'idle',
    '02': 'idle',
    '03': 'idle',
    '04': 'idle',
  });
  const isUnmountingRef = useRef(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      isUnmountingRef.current = false;

      const metaItems = section.querySelectorAll('.projects-intro__meta-item');
      const topDivider = section.querySelector('.projects-intro__divider--top');
      const eyebrowInner = section.querySelector('.projects-intro__eyebrow-inner');
      const headlineInners = section.querySelectorAll('.projects-intro__headline-inner');
      const copyEl = section.querySelector('.projects-intro__copy');
      const indexSection = section.querySelector('.projects-intro__index-wrap');
      const indexDisclosure = section.querySelector('.projects-intro__index-header');
      const itemEls = Array.from(section.querySelectorAll<HTMLElement>('.projects-intro__item'));

      const applyCompletedIntro = () => {
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        if (topDivider) gsap.set(topDivider, { scaleX: 1, clearProps: 'transform,willChange' });
        if (eyebrowInner) gsap.set(eyebrowInner, { yPercent: 0, clearProps: 'transform,willChange' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        introStateRef.current = 'completed';
      };

      const applyCompletedDisclosure = () => {
        if (indexDisclosure) {
          gsap.set(indexDisclosure, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        }
        disclosureStateRef.current = 'completed';
      };

      const applyCompletedItem = (id: string) => {
        const item = itemEls.find((el) => el.dataset.indexId === id);
        if (item) {
          const rule = item.querySelector('.projects-intro__item-rule');
          const num = item.querySelector('.projects-intro__item-num');
          const titleInner = item.querySelector('.projects-intro__item-title-inner');
          const desc = item.querySelector('.projects-intro__item-desc');
          if (rule) gsap.set(rule, { scaleX: 1, clearProps: 'transform,willChange' });
          if (num) gsap.set(num, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
          if (titleInner) gsap.set(titleInner, { yPercent: 0, clearProps: 'transform,willChange' });
          if (desc) gsap.set(desc, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        }
        itemStatesRef.current[id] = 'completed';
      };

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktopOrTablet: '(min-width: 641px)',
          isMobile: '(max-width: 640px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, reduceMotion } = context.conditions ?? {};

          if (reduceMotion) {
            applyCompletedIntro();
            applyCompletedDisclosure();
            TYPOLOGY_INDEX.forEach((entry) => applyCompletedItem(entry.index));
            return;
          }

          // Intro Sequences A, B, C
          if (introStateRef.current === 'completed') {
            applyCompletedIntro();
          } else {
            gsap.set(metaItems, { opacity: 0, y: 12 });
            if (topDivider) gsap.set(topDivider, { scaleX: 0, transformOrigin: 'left center' });
            if (eyebrowInner) gsap.set(eyebrowInner, { yPercent: 105, willChange: 'transform' });
            gsap.set(headlineInners, { yPercent: 105, willChange: 'transform' });
            if (copyEl) gsap.set(copyEl, { opacity: 0, y: 16 });

            const introTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                once: true,
                onEnter: () => {
                  introStateRef.current = 'running';
                },
              },
              onComplete: () => {
                applyCompletedIntro();
              },
            });

            // Sequence A — Architectural Registration (0.00s – 0.84s)
            introTl.to(
              metaItems,
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: MOTION.ease.architectural,
              },
              0
            );

            if (topDivider) {
              introTl.to(
                topDivider,
                {
                  scaleX: 1,
                  duration: 0.8,
                  ease: MOTION.ease.architectural,
                },
                0.04
              );
            }

            // Sequence B — Editorial Typography (0.15s – 1.38s)
            if (eyebrowInner) {
              introTl.to(
                eyebrowInner,
                {
                  yPercent: 0,
                  duration: 0.85,
                  ease: MOTION.ease.architectural,
                },
                0.15
              );
            }

            introTl.to(
              headlineInners,
              {
                yPercent: 0,
                duration: 0.95,
                stagger: 0.14,
                ease: MOTION.ease.architectural,
              },
              0.29
            );

            // Sequence C — Supporting Copy (0.48s – 1.23s)
            if (copyEl) {
              introTl.to(
                copyEl,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.75,
                  ease: MOTION.ease.architectural,
                },
                0.48
              );
            }
          }

          // Sequence D — Architectural Index Assembly
          if (isMobile) {
            if (disclosureStateRef.current === 'completed') {
              applyCompletedDisclosure();
            } else if (indexDisclosure) {
              gsap.set(indexDisclosure, { opacity: 0, y: 10 });
              gsap.to(indexDisclosure, {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: MOTION.ease.architectural,
                scrollTrigger: {
                  trigger: indexDisclosure,
                  start: 'top 90%',
                  once: true,
                  onEnter: () => {
                    disclosureStateRef.current = 'running';
                  },
                },
                onComplete: () => {
                  applyCompletedDisclosure();
                },
              });
            }

            itemEls.forEach((item) => {
              const id = item.dataset.indexId;
              if (!id) return;

              if (itemStatesRef.current[id] === 'completed') {
                applyCompletedItem(id);
                return;
              }

              const rule = item.querySelector('.projects-intro__item-rule');
              const num = item.querySelector('.projects-intro__item-num');
              const titleInner = item.querySelector('.projects-intro__item-title-inner');
              const desc = item.querySelector('.projects-intro__item-desc');

              if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
              if (num) gsap.set(num, { opacity: 0, y: 10 });
              if (titleInner) gsap.set(titleInner, { yPercent: 105, willChange: 'transform' });
              if (desc) gsap.set(desc, { opacity: 0, y: 12 });

              const itemTl = gsap.timeline({
                scrollTrigger: {
                  trigger: item,
                  start: 'top 88%',
                  once: true,
                  onEnter: () => {
                    itemStatesRef.current[id] = 'running';
                  },
                },
                onComplete: () => {
                  applyCompletedItem(id);
                },
              });

              if (rule) {
                itemTl.to(rule, { scaleX: 1, duration: 0.6, ease: MOTION.ease.architectural }, 0);
              }
              if (num) {
                itemTl.to(num, { opacity: 1, y: 0, duration: 0.5, ease: MOTION.ease.architectural }, 0.08);
              }
              if (titleInner) {
                itemTl.to(titleInner, { yPercent: 0, duration: 0.75, ease: MOTION.ease.architectural }, 0.14);
              }
              if (desc) {
                itemTl.to(desc, { opacity: 1, y: 0, duration: 0.6, ease: MOTION.ease.architectural }, 0.24);
              }
            });
          } else if (indexSection) {
            // Desktop / Tablet: reconcile per-entry state so already-completed mobile entries do not replay
            const pendingItems = itemEls.filter((item) => {
              const id = item.dataset.indexId;
              if (!id) return false;
              if (itemStatesRef.current[id] === 'completed') {
                applyCompletedItem(id);
                return false;
              }
              return true;
            });

            if (disclosureStateRef.current === 'completed') {
              applyCompletedDisclosure();
            }

            if (pendingItems.length > 0 || disclosureStateRef.current !== 'completed') {
              const pendingRules: Element[] = [];
              const pendingNums: Element[] = [];
              const pendingTitles: Element[] = [];
              const pendingDescs: Element[] = [];

              pendingItems.forEach((item) => {
                const rule = item.querySelector('.projects-intro__item-rule');
                const num = item.querySelector('.projects-intro__item-num');
                const titleInner = item.querySelector('.projects-intro__item-title-inner');
                const desc = item.querySelector('.projects-intro__item-desc');
                if (rule) {
                  gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
                  pendingRules.push(rule);
                }
                if (num) {
                  gsap.set(num, { opacity: 0, y: 10 });
                  pendingNums.push(num);
                }
                if (titleInner) {
                  gsap.set(titleInner, { yPercent: 105, willChange: 'transform' });
                  pendingTitles.push(titleInner);
                }
                if (desc) {
                  gsap.set(desc, { opacity: 0, y: 12 });
                  pendingDescs.push(desc);
                }
              });

              if (indexDisclosure && disclosureStateRef.current !== 'completed') {
                gsap.set(indexDisclosure, { opacity: 0, y: 10 });
              }

              const indexTl = gsap.timeline({
                scrollTrigger: {
                  trigger: indexSection,
                  start: 'top 82%',
                  once: true,
                  onEnter: () => {
                    if (disclosureStateRef.current !== 'completed') {
                      disclosureStateRef.current = 'running';
                    }
                    pendingItems.forEach((item) => {
                      const id = item.dataset.indexId;
                      if (id && itemStatesRef.current[id] !== 'completed') {
                        itemStatesRef.current[id] = 'running';
                      }
                    });
                  },
                },
                onComplete: () => {
                  applyCompletedDisclosure();
                  pendingItems.forEach((item) => {
                    const id = item.dataset.indexId;
                    if (id) applyCompletedItem(id);
                  });
                },
              });

              if (indexDisclosure && disclosureStateRef.current !== 'completed') {
                indexTl.to(
                  indexDisclosure,
                  { opacity: 1, y: 0, duration: 0.6, ease: MOTION.ease.architectural },
                  0
                );
              }

              if (pendingRules.length > 0) {
                indexTl.to(
                  pendingRules,
                  { scaleX: 1, duration: 0.65, stagger: 0.1, ease: MOTION.ease.architectural },
                  0.08
                );
              }
              if (pendingNums.length > 0) {
                indexTl.to(
                  pendingNums,
                  { opacity: 1, y: 0, duration: 0.55, stagger: 0.1, ease: MOTION.ease.architectural },
                  0.16
                );
              }
              if (pendingTitles.length > 0) {
                indexTl.to(
                  pendingTitles,
                  { yPercent: 0, duration: 0.8, stagger: 0.1, ease: MOTION.ease.architectural },
                  0.22
                );
              }
              if (pendingDescs.length > 0) {
                indexTl.to(
                  pendingDescs,
                  { opacity: 1, y: 0, duration: 0.65, stagger: 0.1, ease: MOTION.ease.architectural },
                  0.35
                );
              }
            }
          }

          return () => {
            if (isUnmountingRef.current) {
              // StrictMode simulated cleanup or route unmount: reset running flags so next mount replays cleanly
              if (introStateRef.current === 'running') {
                introStateRef.current = 'idle';
              }
              if (disclosureStateRef.current === 'running') {
                disclosureStateRef.current = 'idle';
              }
              TYPOLOGY_INDEX.forEach((entry) => {
                if (itemStatesRef.current[entry.index] === 'running') {
                  itemStatesRef.current[entry.index] = 'idle';
                }
              });
              gsap.set([eyebrowInner, ...headlineInners], { clearProps: 'willChange' });
              itemEls.forEach((item) => {
                const titleInner = item.querySelector('.projects-intro__item-title-inner');
                if (titleInner) gsap.set(titleInner, { clearProps: 'willChange' });
              });
            } else {
              // Live matchMedia breakpoint or reduced-motion transition: resolve any running animations to completed
              if (introStateRef.current === 'running') applyCompletedIntro();
              if (disclosureStateRef.current === 'running') applyCompletedDisclosure();
              TYPOLOGY_INDEX.forEach((entry) => {
                if (itemStatesRef.current[entry.index] === 'running') {
                  applyCompletedItem(entry.index);
                }
              });
            }
          };
        }
      );

      return () => {
        isUnmountingRef.current = true;
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="projects-intro"
      className="projects-intro"
      aria-labelledby="projects-intro-heading"
    >
      <div className="container">
        {/* Section Metadata */}
        <div className="projects-intro__meta-row">
          <span className="projects-intro__meta-item projects-intro__meta-index">
            <span className="projects-intro__meta-dot" aria-hidden="true" />
            02 / THE COLLECTION
          </span>
          <span className="projects-intro__meta-item projects-intro__meta-tag">
            FORM / CONTEXT / INTENT
          </span>
        </div>

        <div className="projects-intro__divider projects-intro__divider--top" aria-hidden="true" />

        {/* Asymmetric Editorial Introduction */}
        <div className="projects-intro__editorial">
          <div className="projects-intro__headline-col">
            <p className="projects-intro__eyebrow">
              <span className="projects-intro__eyebrow-inner">
                A STUDY IN BUILT ENVIRONMENTS
              </span>
            </p>

            <h2 id="projects-intro-heading" className="projects-intro__headline">
              <span className="projects-intro__headline-line">
                <span className="projects-intro__headline-inner">Different contexts.</span>
              </span>
              <span className="projects-intro__headline-line">
                <span className="projects-intro__headline-inner projects-intro__headline-inner--accent">
                  One considered approach.
                </span>
              </span>
            </h2>
          </div>

          <div className="projects-intro__copy-col">
            <p className="projects-intro__copy">
              Exploring the relationship between architecture, construction and the environments we
              inhabit. Each context presents different requirements, opportunities and
              considerations, shaping how built form is approached.
            </p>
          </div>
        </div>

        {/* Four-Part Architectural Typology Index */}
        <div className="projects-intro__index-wrap">
          <div className="projects-intro__index-header">
            <span className="projects-intro__index-disclosure">CONCEPTUAL TYPOLOGY INDEX</span>
          </div>

          <ul className="projects-intro__index" aria-label="Conceptual architectural typology index">
            {TYPOLOGY_INDEX.map((entry) => (
              <li key={entry.index} data-index-id={entry.index} className="projects-intro__item">
                <div className="projects-intro__item-rule" aria-hidden="true" />
                <span className="projects-intro__item-num">{entry.index}</span>
                <h3 className="projects-intro__item-title">
                  <span className="projects-intro__item-title-inner">{entry.title}</span>
                </h3>
                <p className="projects-intro__item-desc">{entry.descriptor}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
