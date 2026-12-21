import { useRef } from 'react';
import studyCommercialImg from '@/assets/images/study-commercial.webp';
import studyIndustrialImg from '@/assets/images/study-industrial.webp';
import studyInstitutionalImg from '@/assets/images/study-institutional.webp';
import studyResidentialImg from '@/assets/images/study-residential.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './ProjectsShowcase.css';

/*
 * Proposed prototype content pending business-owner approval.
 * Conceptual architectural studies only — not verified AAKAR BUILDCON completed projects.
 */

type StudyId = '01' | '02' | '03' | '04';
type AnimState = 'idle' | 'running' | 'completed';

interface ArchitecturalStudy {
  id: StudyId;
  layout: 'residential' | 'commercial' | 'institutional' | 'industrial';
  title: string;
  typology: string;
  theme: string;
  summary: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  figLabel: string;
}

const STUDIES: readonly ArchitecturalStudy[] = [
  {
    id: '01',
    layout: 'residential',
    title: 'Residential Study',
    typology: 'RESIDENTIAL ARCHITECTURE',
    theme: 'Living / Privacy / Spatial experience',
    summary:
      'Board-formed concrete and warm natural stone arranged around a quiet water court, balancing threshold privacy with filtered daylight.',
    image: studyResidentialImg,
    width: 1600,
    height: 1067,
    alt: 'Conceptual contemporary Indian residence in exposed board-formed concrete and warm sandstone framing a shallow courtyard water court in late-afternoon sunlight',
    figLabel: 'FIG 03.01 / RESIDENTIAL STUDY',
  },
  {
    id: '02',
    layout: 'commercial',
    title: 'Commercial Study',
    typology: 'COMMERCIAL ARCHITECTURE',
    theme: 'Function / Movement / Adaptability',
    summary:
      'Disciplined structural fins, recessed glazing, and a ground-level stone colonnade establishing civic presence and solar control.',
    image: studyCommercialImg,
    width: 1440,
    height: 1080,
    alt: 'Conceptual contemporary Indian commercial facade with disciplined exposed concrete fins, deep recessed glazing, and honed warm travertine colonnade',
    figLabel: 'FIG 03.02 / COMMERCIAL STUDY',
  },
  {
    id: '03',
    layout: 'institutional',
    title: 'Institutional Study',
    typology: 'INSTITUTIONAL ARCHITECTURE',
    theme: 'Community / Purpose / Shared environments',
    summary:
      'Shaded perimeter circulation, exposed structural frames, and perforated screens shaping an open communal courtyard.',
    image: studyInstitutionalImg,
    width: 1920,
    height: 1080,
    alt: 'Conceptual contemporary Indian institutional courtyard featuring stepped stone paving, exposed concrete colonnade, and terracotta jali screens in warm daylight',
    figLabel: 'FIG 03.03 / INSTITUTIONAL STUDY',
  },
  {
    id: '04',
    layout: 'industrial',
    title: 'Industrial Study',
    typology: 'INDUSTRIAL ARCHITECTURE',
    theme: 'Structure / Efficiency / Operational needs',
    summary:
      'Exposed long-span steel trusses, precast concrete bays, and controlled clerestory daylighting tuned for operational clarity.',
    image: studyIndustrialImg,
    width: 1600,
    height: 1067,
    alt: 'Conceptual contemporary industrial bay featuring exposed dark steel roof trusses, repeated precast concrete structural bays, and clerestory natural daylight',
    figLabel: 'FIG 03.04 / INDUSTRIAL STUDY',
  },
] as const;

export function ProjectsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const statesRef = useRef<Record<'opening' | StudyId, AnimState>>({
    opening: 'idle',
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

      const containerEl = section.querySelector('.projects-showcase__container');
      const openRule = section.querySelector('.projects-showcase__open-rule');
      const openMeta = section.querySelectorAll('.projects-showcase__meta-item');
      const openHeadline = section.querySelectorAll('.projects-showcase__headline-inner');
      const openCopy = section.querySelector('.projects-showcase__open-copy');

      const studyEls = Array.from(section.querySelectorAll<HTMLElement>('.projects-showcase__study'));

      const applyCompletedOpening = () => {
        if (openRule) gsap.set(openRule, { scaleX: 1, clearProps: 'transform,willChange' });
        gsap.set(openMeta, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        gsap.set(openHeadline, { yPercent: 0, clearProps: 'transform,willChange' });
        if (openCopy) gsap.set(openCopy, { opacity: 1, y: 0, clearProps: 'transform,opacity,willChange' });
        statesRef.current.opening = 'completed';
      };

      const applyCompletedStudy = (id: StudyId) => {
        const el = studyEls.find((s) => s.dataset.studyId === id);
        if (el) {
          const mask = el.querySelector('.study__mask');
          const settle = el.querySelector('.study__settle');
          const rules = el.querySelectorAll('.study__rule');
          const corners = el.querySelectorAll('.study__corner');
          const textReveals = el.querySelectorAll('.study__text-reveal');
          const titleLines = el.querySelectorAll('.study__title-inner');

          if (mask) gsap.set(mask, { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'willChange' });
          if (settle) gsap.set(settle, { scale: 1, clearProps: 'transform,willChange' });
          gsap.set(rules, { scaleX: 1, scaleY: 1, clearProps: 'transform' });
          gsap.set(corners, { scale: 1, opacity: 1, clearProps: 'transform,opacity' });
          gsap.set(textReveals, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
          gsap.set(titleLines, { yPercent: 0, clearProps: 'transform,willChange' });
        }
        statesRef.current[id] = 'completed';
      };

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1025px)',
          isTabletOrMobile: '(max-width: 1024px)',
          canPointer: '(min-width: 1025px) and (hover: hover) and (pointer: fine)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, canPointer, reduceMotion } = context.conditions ?? {};

          if (reduceMotion) {
            applyCompletedOpening();
            (['01', '02', '03', '04'] as const).forEach(applyCompletedStudy);
            studyEls.forEach((el) => {
              const sf = el.querySelector('.study__scroll-frame');
              const px = el.querySelector('.study__parallax');
              const pt = el.querySelector('.study__pointer');
              if (sf) gsap.set(sf, { clearProps: 'transform' });
              if (px) gsap.set(px, { clearProps: 'transform' });
              if (pt) gsap.set(pt, { clearProps: 'transform' });
            });
            return;
          }

          // Sequence A — Exhibition Opening
          if (statesRef.current.opening === 'completed') {
            applyCompletedOpening();
          } else {
            if (openRule) gsap.set(openRule, { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(openMeta, { opacity: 0, y: 12 });
            gsap.set(openHeadline, { yPercent: 105 });
            if (openCopy) gsap.set(openCopy, { opacity: 0, y: 14 });

            const openTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                once: true,
                onEnter: () => {
                  statesRef.current.opening = 'running';
                  gsap.set(openHeadline, { willChange: 'transform' });
                },
              },
              onComplete: applyCompletedOpening,
            });

            if (openRule) {
              openTl.to(openRule, { scaleX: 1, duration: 0.75, ease: MOTION.ease.architectural }, 0);
            }
            openTl
              .to(
                openMeta,
                { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: MOTION.ease.architectural },
                0.06
              )
              .to(
                openHeadline,
                { yPercent: 0, duration: 0.9, stagger: 0.14, ease: MOTION.ease.architectural },
                0.18
              );
            if (openCopy) {
              openTl.to(openCopy, { opacity: 1, y: 0, duration: 0.7, ease: MOTION.ease.architectural }, 0.52);
            }
          }

          // Sequences B, C, D, E — Individual Study Entrance Choreography
          const pointerCleanups: Array<() => void> = [];

          studyEls.forEach((studyEl) => {
            const id = studyEl.dataset.studyId as StudyId | undefined;
            if (!id) return;

            const mask = studyEl.querySelector('.study__mask');
            const settle = studyEl.querySelector('.study__settle');
            const rules = studyEl.querySelectorAll('.study__rule');
            const corners = studyEl.querySelectorAll('.study__corner');
            const textReveals = studyEl.querySelectorAll('.study__text-reveal');
            const titleLines = studyEl.querySelectorAll('.study__title-inner');
            const scrollFrame = studyEl.querySelector('.study__scroll-frame');
            const figureShell = studyEl.querySelector('.study__figure-shell');
            const parallaxEl = studyEl.querySelector('.study__parallax');
            const pointerEl = studyEl.querySelector<HTMLElement>('.study__pointer');

            if (statesRef.current[id] === 'completed') {
              applyCompletedStudy(id);
            } else {
              const initialClip =
                id === '01'
                  ? 'inset(28% 24% 28% 24%)'
                  : id === '02'
                    ? 'inset(0% 0% 0% 100%)'
                    : id === '03'
                      ? 'inset(14% 0% 14% 0%)'
                      : 'inset(0% 100% 0% 0%)';

              if (mask) gsap.set(mask, { clipPath: initialClip });
              if (settle) gsap.set(settle, { scale: id === '02' ? 1.08 : 1.1 });
              gsap.set(rules, { scaleX: 0, transformOrigin: 'left center' });
              gsap.set(corners, { scale: 0, opacity: 0 });
              gsap.set(textReveals, { opacity: 0, y: 14 });
              gsap.set(titleLines, { yPercent: 105 });

              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: studyEl,
                  start: 'top 80%',
                  once: true,
                  onEnter: () => {
                    statesRef.current[id] = 'running';
                    if (mask) gsap.set(mask, { willChange: 'clip-path' });
                    if (settle) gsap.set(settle, { willChange: 'transform' });
                    gsap.set(titleLines, { willChange: 'transform' });
                  },
                },
                onComplete: () => applyCompletedStudy(id),
              });

              tl.to(rules, { scaleX: 1, duration: 0.7, stagger: 0.08, ease: MOTION.ease.architectural }, 0)
                .to(corners, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.06, ease: MOTION.ease.architectural }, 0.12);

              if (mask) {
                tl.to(
                  mask,
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: id === '01' ? 1.25 : 1.15,
                    ease: 'power3.inOut',
                  },
                  0.1
                );
              }
              if (settle) {
                tl.to(
                  settle,
                  {
                    scale: 1,
                    duration: 1.4,
                    ease: MOTION.ease.architectural,
                  },
                  0.1
                );
              }

              tl.to(
                titleLines,
                { yPercent: 0, duration: 0.85, stagger: 0.1, ease: MOTION.ease.architectural },
                0.28
              ).to(
                textReveals,
                { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: MOTION.ease.architectural },
                0.4
              );
            }

            // Desktop Scroll-Driven Transformations (separate transform owners)
            if (isDesktop) {
              if (id === '03' && scrollFrame && figureShell && containerEl) {
                const topRuleEl = studyEl.querySelector('.study__rule--top');
                const captionEl = studyEl.querySelector('.study__figcaption');

                const computeInstitutionalScale = () => {
                  const frameRect = figureShell.getBoundingClientRect();
                  const containerRect = containerEl.getBoundingClientRect();
                  if (!frameRect.width || !frameRect.height || !containerRect.width) return 1;

                  const cornerMargin = 6;
                  const symX = Math.min(
                    Math.max(0, frameRect.left - containerRect.left - cornerMargin),
                    Math.max(0, containerRect.right - frameRect.right - cornerMargin)
                  );
                  const maxScaleX = 1 + (2 * symX * 0.92) / frameRect.width;

                  const topClearance = topRuleEl
                    ? Math.max(0, frameRect.top - topRuleEl.getBoundingClientRect().bottom - cornerMargin)
                    : 48;
                  const bottomClearance = captionEl
                    ? Math.max(0, captionEl.getBoundingClientRect().top - frameRect.bottom - cornerMargin)
                    : 48;
                  const symY = Math.min(topClearance, bottomClearance);
                  const maxScaleY = 1 + (2 * symY * 0.92) / frameRect.height;

                  const restrictiveMax = Math.min(1.14, maxScaleX, maxScaleY);
                  return Number(gsap.utils.clamp(1, 1.14, restrictiveMax).toFixed(3));
                };

                gsap.fromTo(
                  scrollFrame,
                  { scale: 1 },
                  {
                    scale: () => computeInstitutionalScale(),
                    ease: MOTION.ease.scrub,
                    scrollTrigger: {
                      trigger: studyEl,
                      start: 'top 80%',
                      end: 'bottom 25%',
                      scrub: 1.0,
                      invalidateOnRefresh: true,
                    },
                  }
                );
              }

              if ((id === '02' || id === '03' || id === '04') && parallaxEl) {
                gsap.fromTo(
                  parallaxEl,
                  { yPercent: -3.5 },
                  {
                    yPercent: 3.5,
                    ease: MOTION.ease.scrub,
                    scrollTrigger: {
                      trigger: studyEl,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                      invalidateOnRefresh: true,
                    },
                  }
                );
              }
            }

            // Sequence F — Desktop Pointer Depth (eligible fine-pointer devices only)
            if (canPointer && pointerEl) {
              const xTo = gsap.quickTo(pointerEl, 'x', { duration: 0.6, ease: 'power3.out' });
              const yTo = gsap.quickTo(pointerEl, 'y', { duration: 0.6, ease: 'power3.out' });

              const onMove = (e: PointerEvent) => {
                const r = studyEl.getBoundingClientRect();
                const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
                const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
                xTo(gsap.utils.clamp(-7, 7, nx * 7));
                yTo(gsap.utils.clamp(-7, 7, ny * 7));
              };
              const onLeave = () => {
                xTo(0);
                yTo(0);
              };

              studyEl.addEventListener('pointermove', onMove, { passive: true });
              studyEl.addEventListener('pointerleave', onLeave);
              studyEl.addEventListener('pointercancel', onLeave);
              pointerCleanups.push(() => {
                studyEl.removeEventListener('pointermove', onMove);
                studyEl.removeEventListener('pointerleave', onLeave);
                studyEl.removeEventListener('pointercancel', onLeave);
                gsap.killTweensOf(pointerEl);
                gsap.set(pointerEl, { x: 0, y: 0, clearProps: 'transform' });
              });
            }
          });

          return () => {
            pointerCleanups.forEach((fn) => fn());

            if (isUnmountingRef.current) {
              (['opening', '01', '02', '03', '04'] as const).forEach((key) => {
                if (statesRef.current[key] === 'running') {
                  statesRef.current[key] = 'idle';
                }
              });
              gsap.set(openHeadline, { clearProps: 'willChange' });
              studyEls.forEach((el) => {
                const mask = el.querySelector('.study__mask');
                const settle = el.querySelector('.study__settle');
                const titleLines = el.querySelectorAll('.study__title-inner');
                if (mask) gsap.set(mask, { clearProps: 'willChange' });
                if (settle) gsap.set(settle, { clearProps: 'willChange' });
                gsap.set(titleLines, { clearProps: 'willChange' });
              });
            } else {
              if (statesRef.current.opening === 'running') applyCompletedOpening();
              (['01', '02', '03', '04'] as const).forEach((id) => {
                if (statesRef.current[id] === 'running') applyCompletedStudy(id);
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
      id="projects-showcase"
      className="projects-showcase"
      aria-labelledby="projects-showcase-heading"
    >
      <div className="container projects-showcase__container">
        {/* Section Opening */}
        <header className="projects-showcase__opening">
          <div className="projects-showcase__meta-row">
            <span className="projects-showcase__meta-item projects-showcase__meta-index">
              <span className="projects-showcase__meta-dot" aria-hidden="true" />
              03 / SELECTED STUDIES
            </span>
            <span className="projects-showcase__meta-item projects-showcase__meta-tag">
              FORM / MATERIAL / SPACE
            </span>
          </div>

          <div className="projects-showcase__open-rule" aria-hidden="true" />

          <div className="projects-showcase__open-grid">
            <h2 id="projects-showcase-heading" className="projects-showcase__headline">
              <span className="projects-showcase__headline-line">
                <span className="projects-showcase__headline-inner">Architecture,</span>
              </span>
              <span className="projects-showcase__headline-line">
                <span className="projects-showcase__headline-inner projects-showcase__headline-inner--accent">
                  in context.
                </span>
              </span>
            </h2>

            <div className="projects-showcase__open-copy">
              <p className="projects-showcase__lead">
                An exploration of built form across different environments, scales and spatial
                requirements.
              </p>
              <p className="projects-showcase__open-disclosure">
                CONCEPTUAL EXHIBITION — NOT A PROJECT RECORD
              </p>
            </div>
          </div>
        </header>

        {/* Architectural Study Collection */}
        <div className="projects-showcase__studies">
          {STUDIES.map((study) => (
            <article
              key={study.id}
              data-study-id={study.id}
              className={`projects-showcase__study study study--${study.layout}`}
            >
              <div className="study__rule study__rule--top" aria-hidden="true" />

              <div className="study__layout">
                {/* Architectural Photograph Shell */}
                <figure className="study__figure">
                  <div className="study__figure-shell">
                    <div className="study__scroll-frame">
                      <div className="study__mask">
                        <div className="study__parallax">
                          <div className="study__pointer">
                            <div className="study__settle">
                              <img
                                src={study.image}
                                alt={study.alt}
                                width={study.width}
                                height={study.height}
                                loading="lazy"
                                decoding="async"
                                className="study__image"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <span className="study__corner study__corner--tl" aria-hidden="true" />
                      <span className="study__corner study__corner--br" aria-hidden="true" />
                    </div>
                  </div>

                  <figcaption className="study__figcaption study__text-reveal">
                    <span>{study.figLabel}</span>
                    <span className="study__disclosure">CONCEPTUAL STUDY — NOT A PROJECT RECORD</span>
                  </figcaption>
                </figure>

                {/* Editorial Metadata Column */}
                <div className="study__meta">
                  <div className="study__meta-top study__text-reveal">
                    <span className="study__num">{study.id}</span>
                    <span className="study__typology">{study.typology}</span>
                  </div>

                  <h3 className="study__title">
                    <span className="study__title-line">
                      <span className="study__title-inner">{study.title}</span>
                    </span>
                  </h3>

                  <p className="study__theme study__text-reveal">{study.theme}</p>
                  <p className="study__summary study__text-reveal">{study.summary}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
