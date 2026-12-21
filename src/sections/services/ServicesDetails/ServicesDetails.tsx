import { useRef } from 'react';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import imgConstruction from '@/assets/images/service-detail-construction.webp';
import imgPlanning from '@/assets/images/service-detail-planning.webp';
import imgEngineering from '@/assets/images/service-detail-engineering.webp';
import imgDelivery from '@/assets/images/service-detail-delivery.webp';
import './ServicesDetails.css';

interface ServiceChapter {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  focusAreas: readonly string[];
  layout: 'media-left' | 'media-right';
  aspect: '3-2' | '4-3';
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  figureCode: string;
}

// Proposed prototype service content — confirm final copy with business owner.
const SERVICE_CHAPTERS: readonly ServiceChapter[] = [
  {
    index: '01',
    eyebrow: 'FROM INTENT TO REALITY',
    title: 'Construction & Execution',
    description:
      'Translating architectural intent into built form through considered construction practices, coordinated site activities, and attention to execution.',
    focusAreas: [
      'Site execution and coordination',
      'Structural construction',
      'Architectural implementation',
      'Construction sequencing',
    ],
    layout: 'media-left',
    aspect: '3-2',
    image: imgConstruction,
    imageWidth: 1440,
    imageHeight: 960,
    imageAlt:
      'Multi-level cast-in-place exposed concrete columns and braced column formwork inside an active architectural construction framework',
    figureCode: 'FIG 03.01 / CONSTRUCTION STUDY',
  },
  {
    index: '02',
    eyebrow: 'CLARITY BEFORE CONSTRUCTION',
    title: 'Planning & Coordination',
    description:
      'Connecting project requirements, construction activities, and available resources through thoughtful planning and coordinated decision-making.',
    focusAreas: [
      'Construction planning',
      'Project coordination',
      'Resource organization',
      'Execution sequencing',
    ],
    layout: 'media-right',
    aspect: '4-3',
    image: imgPlanning,
    imageWidth: 1280,
    imageHeight: 960,
    imageAlt:
      'Architectural floor plans, rolled structural drawings, stone and concrete material samples, and a brass scale ruler arranged on an oak studio table',
    figureCode: 'FIG 03.02 / PLANNING STUDY',
  },
  {
    index: '03',
    eyebrow: 'PRECISION THROUGH UNDERSTANDING',
    title: 'Engineering & Technical Insight',
    description:
      'Applying technical understanding to construction decisions, helping align architectural intent with practical execution requirements.',
    focusAreas: [
      'Technical coordination',
      'Constructability considerations',
      'Structural understanding',
      'Construction detailing',
    ],
    layout: 'media-left',
    aspect: '3-2',
    image: imgEngineering,
    imageWidth: 1440,
    imageHeight: 960,
    imageAlt:
      'Close-up structural junction showing a cast-in-place concrete column and beam connected to a matte steel plate and bolted I-beam',
    figureCode: 'FIG 03.03 / STRUCTURAL STUDY',
  },
  {
    index: '04',
    eyebrow: 'CONSIDERED THROUGH COMPLETION',
    title: 'Quality & Project Delivery',
    description:
      'Maintaining attention to detail, consistency, and accountability throughout the construction process and its final stages.',
    focusAreas: [
      'Workmanship considerations',
      'Execution review',
      'Completion coordination',
      'Project handover support',
    ],
    layout: 'media-right',
    aspect: '4-3',
    image: imgDelivery,
    imageWidth: 1280,
    imageHeight: 960,
    imageAlt:
      'Completed contemporary concrete and travertine stone pavilion interior featuring warm natural daylight and a slatted timber soffit',
    figureCode: 'FIG 03.04 / COMPLETION STUDY',
  },
];

type EntranceStatus = 'idle' | 'running' | 'completed';

const PARALLAX_QUERY =
  '(min-width: 901px) and (hover: hover) and (pointer: fine)';
const MOBILE_QUERY = '(max-width: 900.98px)';
const PARALLAX_SAFETY_PX = 2;
const PARALLAX_MAX_PX = 16;

function computeSafeParallaxAmplitude(
  maskEl: HTMLElement,
  parallaxEl: HTMLElement,
  chapterEl: HTMLElement,
): number {
  const maskRect = maskEl.getBoundingClientRect();
  const parallaxRect = parallaxEl.getBoundingClientRect();
  const topOverscan = Math.max(0, maskRect.top - parallaxRect.top);
  const bottomOverscan = Math.max(0, parallaxRect.bottom - maskRect.bottom);
  const safeAmplitude = Math.max(
    0,
    Math.min(
      PARALLAX_MAX_PX,
      Math.floor(topOverscan - PARALLAX_SAFETY_PX),
      Math.floor(bottomOverscan - PARALLAX_SAFETY_PX),
    ),
  );

  chapterEl.dataset.parallaxMetrics = JSON.stringify({
    maskHeight: Math.round(maskRect.height),
    parallaxHeight: Math.round(parallaxRect.height),
    topOverscan: Number(topOverscan.toFixed(1)),
    bottomOverscan: Number(bottomOverscan.toFixed(1)),
    safeAmplitude,
  });

  return safeAmplitude;
}

export function ServicesDetails() {
  const sectionRef = useRef<HTMLElement>(null);
  const lifecycleRef = useRef<{
    header: EntranceStatus;
    chapters: EntranceStatus[];
  }>({
    header: 'idle',
    chapters: ['idle', 'idle', 'idle', 'idle'],
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktopParallax: PARALLAX_QUERY,
          isMobile: MOBILE_QUERY,
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktopParallax, isMobile, reduceMotion } =
            context.conditions ?? {};
          const activeTimelines: gsap.core.Timeline[] = [];
          const runningCleanups: Array<() => void> = [];

          const masks = gsap.utils.toArray<HTMLElement>(
            '.services-details__media-mask',
            section,
          );
          const reveals = gsap.utils.toArray<HTMLElement>(
            '.services-details__image-reveal',
            section,
          );
          const parallaxEls = gsap.utils.toArray<HTMLElement>(
            '.services-details__image-parallax',
            section,
          );
          const chapters = gsap.utils.toArray<HTMLElement>(
            '.services-details__chapter',
            section,
          );

          const headerTargets = gsap.utils.toArray<HTMLElement>(
            '.services-details__meta-item, .services-details__divider, .services-details__eyebrow, .services-details__headline-inner, .services-details__subtext',
            section,
          );

          const resolveHeaderToFinal = () => {
            gsap.set(headerTargets, {
              clearProps: 'transform,opacity',
            });
            lifecycleRef.current.header = 'completed';
          };

          const resolveChapterToFinal = (chapter: HTMLElement, idx: number) => {
            const targets = chapter.querySelectorAll(
              '.services-details__chapter-rule, .services-details__media-mask, .services-details__image-reveal, .services-details__chapter-meta, .services-details__chapter-title-inner, .services-details__chapter-desc, .services-details__focus-item, .services-details__figcaption',
            );
            gsap.set(targets, {
              clearProps: 'transform,opacity,clipPath',
            });
            lifecycleRef.current.chapters[idx] = 'completed';
          };

          if (reduceMotion) {
            resolveHeaderToFinal();
            chapters.forEach((ch, idx) => resolveChapterToFinal(ch, idx));
            gsap.set(parallaxEls, { clearProps: 'transform' });
            section.dataset.lifecycleHeader = 'completed';
            section.dataset.lifecycleChapters = JSON.stringify(
              lifecycleRef.current.chapters,
            );
            return;
          }

          // 1. Section Header Entrance (idle -> running -> completed)
          if (lifecycleRef.current.header === 'completed') {
            resolveHeaderToFinal();
          } else {
            const headerTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: '.services-details__header',
                  start: isMobile ? 'top 88%' : 'top 84%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.header === 'idle') {
                      lifecycleRef.current.header = 'running';
                      section.dataset.lifecycleHeader = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.header = 'completed';
                  section.dataset.lifecycleHeader = 'completed';
                },
              })
              .from('.services-details__meta-item', {
                y: 12,
                opacity: 0,
                duration: isMobile ? 0.45 : 0.55,
                stagger: 0.07,
                clearProps: 'transform,opacity',
              })
              .from(
                '.services-details__divider',
                {
                  scaleX: 0,
                  duration: isMobile ? 0.65 : 0.85,
                  clearProps: 'transform',
                },
                0.06,
              )
              .from(
                '.services-details__eyebrow',
                {
                  y: 10,
                  opacity: 0,
                  duration: isMobile ? 0.4 : 0.5,
                  clearProps: 'transform,opacity',
                },
                0.12,
              )
              .from(
                '.services-details__headline-inner',
                {
                  yPercent: 105,
                  duration: isMobile ? 0.72 : 0.95,
                  stagger: 0.12,
                  clearProps: 'transform',
                },
                0.16,
              )
              .from(
                '.services-details__subtext',
                {
                  y: 12,
                  opacity: 0,
                  duration: isMobile ? 0.55 : 0.7,
                  clearProps: 'transform,opacity',
                },
                0.3,
              );

            activeTimelines.push(headerTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.header === 'running') {
                headerTl.kill();
                resolveHeaderToFinal();
              }
            });
          }

          // 2. Alternating Chapter Entrances (idle -> running -> completed)
          chapters.forEach((chapter, idx) => {
            if (lifecycleRef.current.chapters[idx] === 'completed') {
              resolveChapterToFinal(chapter, idx);
              return;
            }

            const rule = chapter.querySelector('.services-details__chapter-rule');
            const mask = chapter.querySelector('.services-details__media-mask');
            const reveal = chapter.querySelector(
              '.services-details__image-reveal',
            );
            const meta = chapter.querySelector('.services-details__chapter-meta');
            const titleInner = chapter.querySelector(
              '.services-details__chapter-title-inner',
            );
            const desc = chapter.querySelector('.services-details__chapter-desc');
            const focusItems = chapter.querySelectorAll(
              '.services-details__focus-item',
            );
            const caption = chapter.querySelector('.services-details__figcaption');

            const fromClip =
              idx % 2 === 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';

            const chapterTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: chapter,
                  start: isMobile ? 'top 88%' : 'top 82%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.chapters[idx] === 'idle') {
                      lifecycleRef.current.chapters[idx] = 'running';
                      section.dataset.lifecycleChapters = JSON.stringify(
                        lifecycleRef.current.chapters,
                      );
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.chapters[idx] = 'completed';
                  section.dataset.lifecycleChapters = JSON.stringify(
                    lifecycleRef.current.chapters,
                  );
                },
              })
              .from(rule, {
                scaleX: 0,
                duration: isMobile ? 0.6 : 0.8,
                clearProps: 'transform',
              })
              .fromTo(
                mask,
                { clipPath: fromClip },
                {
                  clipPath: 'inset(0 0% 0 0%)',
                  duration: isMobile ? 0.78 : 1.1,
                  ease: MOTION.ease.reveal,
                  clearProps: 'clipPath',
                },
                0.06,
              )
              .fromTo(
                reveal,
                { scale: isMobile ? 1.04 : 1.06 },
                {
                  scale: 1,
                  duration: isMobile ? 0.88 : 1.25,
                  ease: MOTION.ease.reveal,
                  clearProps: 'transform',
                },
                0.06,
              )
              .from(
                meta,
                {
                  y: 10,
                  opacity: 0,
                  duration: isMobile ? 0.42 : 0.5,
                  clearProps: 'transform,opacity',
                },
                0.14,
              )
              .from(
                titleInner,
                {
                  yPercent: 105,
                  duration: isMobile ? 0.68 : 0.85,
                  clearProps: 'transform',
                },
                0.18,
              )
              .from(
                desc,
                {
                  y: 12,
                  opacity: 0,
                  duration: isMobile ? 0.5 : 0.65,
                  clearProps: 'transform,opacity',
                },
                0.28,
              )
              .from(
                focusItems,
                {
                  y: 8,
                  opacity: 0,
                  duration: isMobile ? 0.45 : 0.55,
                  stagger: isMobile ? 0.045 : 0.06,
                  clearProps: 'transform,opacity',
                },
                0.36,
              )
              .from(
                caption,
                {
                  y: 6,
                  opacity: 0,
                  duration: isMobile ? 0.4 : 0.5,
                  clearProps: 'transform,opacity',
                },
                0.42,
              );

            activeTimelines.push(chapterTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.chapters[idx] === 'running') {
                chapterTl.kill();
                resolveChapterToFinal(chapter, idx);
              }
            });
          });

          // 3. Geometry-Bounded Desktop Fine-Pointer Parallax
          let resizeObserver: ResizeObserver | undefined;
          let refreshTimer: number | undefined;
          let lastMaskHeights: number[] = [];

          if (isDesktopParallax) {
            parallaxEls.forEach((parallaxEl, idx) => {
              const triggerChapter = chapters[idx];
              const maskEl = masks[idx];
              if (!triggerChapter || !maskEl) return;

              let amp = computeSafeParallaxAmplitude(
                maskEl,
                parallaxEl,
                triggerChapter,
              );
              if (amp < 2) {
                gsap.set(parallaxEl, { clearProps: 'transform' });
                return;
              }

              const pTl = gsap
                .timeline({
                  defaults: { ease: 'none' },
                  scrollTrigger: {
                    trigger: triggerChapter,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                    invalidateOnRefresh: true,
                    onRefresh: () => {
                      amp = computeSafeParallaxAmplitude(
                        maskEl,
                        parallaxEl,
                        triggerChapter,
                      );
                    },
                  },
                })
                .fromTo(
                  parallaxEl,
                  { y: () => -amp },
                  { y: () => amp },
                );
              activeTimelines.push(pTl);
            });

            if (typeof ResizeObserver !== 'undefined') {
              lastMaskHeights = masks.map((m) =>
                Math.round(m.getBoundingClientRect().height),
              );
              resizeObserver = new ResizeObserver(() => {
                const changed = masks.some(
                  (m, i) =>
                    Math.abs(
                      Math.round(m.getBoundingClientRect().height) -
                        (lastMaskHeights[i] ?? 0),
                    ) >= 2,
                );
                if (changed) {
                  lastMaskHeights = masks.map((m) =>
                    Math.round(m.getBoundingClientRect().height),
                  );
                  window.clearTimeout(refreshTimer);
                  refreshTimer = window.setTimeout(() => {
                    ScrollTrigger.refresh();
                  }, 120);
                }
              });
              masks.forEach((m) => resizeObserver?.observe(m));
            }
          } else {
            gsap.set(parallaxEls, { clearProps: 'transform' });
            chapters.forEach((ch) => {
              delete ch.dataset.parallaxMetrics;
            });
          }

          section.dataset.lifecycleHeader = lifecycleRef.current.header;
          section.dataset.lifecycleChapters = JSON.stringify(
            lifecycleRef.current.chapters,
          );

          return () => {
            window.clearTimeout(refreshTimer);
            resizeObserver?.disconnect();
            runningCleanups.forEach((fn) => fn());
            activeTimelines.forEach((tl) => tl.kill());
            activeTimelines.length = 0;
            gsap.set(parallaxEls, { clearProps: 'transform' });
            gsap.set(reveals, { clearProps: 'transform' });
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="services-details"
      aria-labelledby="services-details-heading"
    >
      <div className="container">
        {/* Section Metadata */}
        <header className="services-details__header">
          <div className="services-details__meta">
            <span className="services-details__meta-item services-details__meta-label">
              <span className="services-details__marker" aria-hidden="true" />
              <span>03 / WHAT WE DO</span>
            </span>
            <span className="services-details__meta-item services-details__meta-tag">
              EXPERTISE / EXECUTION
            </span>
          </div>
          <div className="services-details__divider" aria-hidden="true" />
        </header>

        {/* Section Introduction */}
        <div className="services-details__intro">
          <p className="services-details__eyebrow">OUR SERVICES IN PRACTICE</p>
          <h2
            id="services-details-heading"
            className="services-details__headline"
          >
            <span className="services-details__headline-mask">
              <span className="services-details__headline-inner">
                Expertise in action.
              </span>
            </span>
            <span className="services-details__headline-mask">
              <span className="services-details__headline-inner services-details__headline-accent">
                Purpose in every detail.
              </span>
            </span>
          </h2>
          <p className="services-details__subtext">
            From the earliest planning decisions to the final details of
            execution, our capabilities bring clarity, coordination, and
            considered craftsmanship to the built environment.
          </p>
        </div>

        {/* Four Alternating Editorial Service Chapters (Semantic Reading Order) */}
        <div className="services-details__chapters">
          {SERVICE_CHAPTERS.map((chapter) => {
            const titleId = `services-detail-title-${chapter.index}`;
            return (
              <article
                key={chapter.index}
                aria-labelledby={titleId}
                className={`services-details__chapter services-details__chapter--${chapter.layout}`}
              >
                <div
                  className="services-details__chapter-rule"
                  aria-hidden="true"
                />
                <div className="services-details__chapter-grid">
                  {/* 1. Chapter Metadata & 2. Service h3 Heading */}
                  <div className="services-details__chapter-head">
                    <p className="services-details__chapter-meta">
                      <span className="services-details__chapter-index">
                        {chapter.index}
                      </span>
                      <span aria-hidden="true">—</span>
                      <span>{chapter.eyebrow}</span>
                    </p>
                    <h3 id={titleId} className="services-details__chapter-title">
                      <span className="services-details__chapter-title-mask">
                        <span className="services-details__chapter-title-inner">
                          {chapter.title}
                        </span>
                      </span>
                    </h3>
                  </div>

                  {/* 3. Figure & Figcaption */}
                  <figure className="services-details__figure">
                    <div
                      className={`services-details__media-mask${
                        chapter.aspect === '4-3'
                          ? ' services-details__media-mask--4-3'
                          : ''
                      }`}
                    >
                      <div className="services-details__image-parallax">
                        <div className="services-details__image-reveal">
                          <img
                            src={chapter.image}
                            alt={chapter.imageAlt}
                            width={chapter.imageWidth}
                            height={chapter.imageHeight}
                            loading="lazy"
                            decoding="async"
                            className="services-details__image"
                          />
                        </div>
                      </div>
                    </div>
                    <figcaption className="services-details__figcaption">
                      <span className="services-details__caption-code">
                        {chapter.figureCode}
                      </span>
                      <span>ILLUSTRATIVE STUDY — NOT A PROJECT RECORD</span>
                    </figcaption>
                  </figure>

                  {/* 4. Supporting Description */}
                  <p className="services-details__chapter-desc">
                    {chapter.description}
                  </p>

                  {/* 5. Focus-Area List */}
                  <ul className="services-details__focus-list">
                    {chapter.focusAreas.map((area) => (
                      <li key={area} className="services-details__focus-item">
                        <span
                          className="services-details__focus-tick"
                          aria-hidden="true"
                        />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
