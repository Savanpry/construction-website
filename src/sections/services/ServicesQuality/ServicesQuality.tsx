import { useRef } from 'react';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import materialImg from '@/assets/images/why-aakar.webp';
import './ServicesQuality.css';

interface CommitmentEntry {
  index: string;
  title: string;
  description: string;
}

// Proposed prototype commitment copy — confirm final copy with business owner.
const COMMITMENT_ENTRIES: readonly CommitmentEntry[] = [
  {
    index: '01',
    title: 'Material Integrity',
    description:
      'Consideration of material suitability, application, and the interfaces that contribute to the character and performance of the built environment.',
  },
  {
    index: '02',
    title: 'Precision in Execution',
    description:
      'Attention to dimensions, alignment, construction details, and the coordination required to translate design intent into built form.',
  },
  {
    index: '03',
    title: 'Quality at Every Stage',
    description:
      'A quality-conscious approach that considers workmanship and construction details throughout the progression of a project.',
  },
  {
    index: '04',
    title: 'Responsible Coordination',
    description:
      'Considered communication and coordination between project requirements, construction activities, and the people involved in execution.',
  },
];

type EntranceStatus = 'idle' | 'running' | 'completed';

const PARALLAX_QUERY =
  '(min-width: 901px) and (min-height: 700px) and (hover: hover) and (pointer: fine)';
const MOBILE_QUERY = '(max-width: 900.98px)';
const PARALLAX_SAFETY_PX = 2;
const PARALLAX_MAX_PX = 14;

function computeSafeParallaxAmplitude(
  maskEl: HTMLElement,
  parallaxEl: HTMLElement,
): number {
  const maskRect = maskEl.getBoundingClientRect();
  const parallaxRect = parallaxEl.getBoundingClientRect();
  const topOverscan = Math.max(0, maskRect.top - parallaxRect.top);
  const bottomOverscan = Math.max(0, parallaxRect.bottom - maskRect.bottom);
  return Math.max(
    0,
    Math.min(
      PARALLAX_MAX_PX,
      Math.floor(topOverscan - PARALLAX_SAFETY_PX),
      Math.floor(bottomOverscan - PARALLAX_SAFETY_PX),
    ),
  );
}

export function ServicesQuality() {
  const sectionRef = useRef<HTMLElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  const lifecycleRef = useRef<{
    header: EntranceStatus;
    image: EntranceStatus;
    entries: EntranceStatus[];
  }>({
    header: 'idle',
    image: 'idle',
    entries: ['idle', 'idle', 'idle', 'idle'],
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      const maskEl = maskRef.current;
      const parallaxEl = parallaxRef.current;
      const revealEl = revealRef.current;
      if (!section || !maskEl || !parallaxEl || !revealEl) return;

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

          const headerTargets = gsap.utils.toArray<HTMLElement>(
            '.services-quality__meta-item, .services-quality__divider, .services-quality__eyebrow, .services-quality__headline-inner, .services-quality__subtext',
            section,
          );
          const figureCaption = section.querySelector<HTMLElement>(
            '.services-quality__figcaption',
          );
          const entryItems = gsap.utils.toArray<HTMLElement>(
            '.services-quality__item',
            section,
          );

          const resolveHeaderToFinal = () => {
            gsap.set(headerTargets, { clearProps: 'transform,opacity' });
            lifecycleRef.current.header = 'completed';
          };

          const resolveImageToFinal = () => {
            gsap.set(maskEl, { clearProps: 'clipPath' });
            gsap.set(revealEl, { clearProps: 'transform' });
            if (figureCaption) {
              gsap.set(figureCaption, { clearProps: 'transform,opacity' });
            }
            lifecycleRef.current.image = 'completed';
          };

          const resolveEntryToFinal = (item: HTMLElement, idx: number) => {
            const targets = item.querySelectorAll(
              '.services-quality__item-divider, .services-quality__item-index, .services-quality__item-title-inner, .services-quality__item-desc',
            );
            gsap.set(targets, { clearProps: 'transform,opacity' });
            lifecycleRef.current.entries[idx] = 'completed';
          };

          if (reduceMotion) {
            resolveHeaderToFinal();
            resolveImageToFinal();
            entryItems.forEach((item, idx) => resolveEntryToFinal(item, idx));
            gsap.set(parallaxEl, { clearProps: 'transform' });
            return;
          }

          // 1. Section Introduction Entrance
          if (lifecycleRef.current.header === 'completed') {
            resolveHeaderToFinal();
          } else {
            const headerTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: '.services-quality__header',
                  start: isMobile ? 'top 88%' : 'top 84%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.header === 'idle') {
                      lifecycleRef.current.header = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.header = 'completed';
                },
              })
              .from('.services-quality__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.services-quality__divider',
                {
                  scaleX: 0,
                  duration: 0.85,
                  clearProps: 'transform',
                },
                0.08,
              )
              .from(
                '.services-quality__eyebrow',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.5,
                  clearProps: 'transform,opacity',
                },
                0.14,
              )
              .from(
                '.services-quality__headline-inner',
                {
                  yPercent: 105,
                  duration: 0.95,
                  stagger: 0.14,
                  clearProps: 'transform',
                },
                0.2,
              )
              .from(
                '.services-quality__subtext',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.7,
                  clearProps: 'transform,opacity',
                },
                0.38,
              );

            activeTimelines.push(headerTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.header === 'running') {
                headerTl.kill();
                resolveHeaderToFinal();
              }
            });
          }

          // 2. Architectural Photography Reveal
          if (lifecycleRef.current.image === 'completed') {
            resolveImageToFinal();
          } else {
            const imgTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.reveal },
                scrollTrigger: {
                  trigger: maskEl,
                  start: isMobile ? 'top 86%' : 'top 82%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.image === 'idle') {
                      lifecycleRef.current.image = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.image = 'completed';
                },
              })
              .fromTo(
                maskEl,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: isMobile ? 0.9 : 1.2,
                  clearProps: 'clipPath',
                },
                0,
              )
              .fromTo(
                revealEl,
                { scale: isMobile ? 1.05 : 1.08 },
                {
                  scale: 1,
                  duration: isMobile ? 1.05 : 1.35,
                  clearProps: 'transform',
                },
                0,
              );

            if (figureCaption) {
              imgTl.from(
                figureCaption,
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.55,
                  ease: MOTION.ease.architectural,
                  clearProps: 'transform,opacity',
                },
                0.65,
              );
            }

            activeTimelines.push(imgTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.image === 'running') {
                imgTl.kill();
                resolveImageToFinal();
              }
            });
          }

          // 3. Commitment Entry Animations (independent per entry)
          entryItems.forEach((item, idx) => {
            if (lifecycleRef.current.entries[idx] === 'completed') {
              resolveEntryToFinal(item, idx);
              return;
            }

            const divider = item.querySelector(
              '.services-quality__item-divider',
            );
            const indexEl = item.querySelector('.services-quality__item-index');
            const titleInner = item.querySelector(
              '.services-quality__item-title-inner',
            );
            const descEl = item.querySelector('.services-quality__item-desc');

            const entryTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: item,
                  start: isMobile ? 'top 88%' : 'top 86%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.entries[idx] === 'idle') {
                      lifecycleRef.current.entries[idx] = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.entries[idx] = 'completed';
                },
              })
              .from(divider, {
                scaleX: 0,
                duration: 0.72,
                clearProps: 'transform',
              })
              .from(
                indexEl,
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.45,
                  clearProps: 'transform,opacity',
                },
                0.06,
              )
              .from(
                titleInner,
                {
                  yPercent: 105,
                  duration: 0.78,
                  clearProps: 'transform',
                },
                0.12,
              )
              .from(
                descEl,
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.6,
                  clearProps: 'transform,opacity',
                },
                0.22,
              );

            activeTimelines.push(entryTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.entries[idx] === 'running') {
                entryTl.kill();
                resolveEntryToFinal(item, idx);
              }
            });
          });

          // 4. Subtle Geometry-Bounded Desktop Parallax
          let resizeObserver: ResizeObserver | undefined;
          let refreshTimer: number | undefined;

          if (isDesktopParallax) {
            let amp = computeSafeParallaxAmplitude(maskEl, parallaxEl);
            section.dataset.parallaxAmp = String(amp);

            if (amp >= 2) {
              const pTl = gsap
                .timeline({
                  defaults: { ease: 'none' },
                  scrollTrigger: {
                    trigger: maskEl,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                    invalidateOnRefresh: true,
                    onRefresh: () => {
                      amp = computeSafeParallaxAmplitude(maskEl, parallaxEl);
                      section.dataset.parallaxAmp = String(amp);
                    },
                  },
                })
                .fromTo(
                  parallaxEl,
                  { y: () => -amp },
                  { y: () => amp },
                );

              activeTimelines.push(pTl);

              if (typeof ResizeObserver !== 'undefined') {
                let lastMaskH = Math.round(maskEl.getBoundingClientRect().height);
                resizeObserver = new ResizeObserver(() => {
                  const h = Math.round(maskEl.getBoundingClientRect().height);
                  if (Math.abs(h - lastMaskH) >= 2) {
                    lastMaskH = h;
                    window.clearTimeout(refreshTimer);
                    refreshTimer = window.setTimeout(() => {
                      ScrollTrigger.refresh();
                    }, 120);
                  }
                });
                resizeObserver.observe(maskEl);
              }
            } else {
              gsap.set(parallaxEl, { clearProps: 'transform' });
            }
          } else {
            section.dataset.parallaxAmp = '0';
            gsap.set(parallaxEl, { clearProps: 'transform' });
          }

          return () => {
            window.clearTimeout(refreshTimer);
            resizeObserver?.disconnect();
            runningCleanups.forEach((fn) => fn());
            activeTimelines.forEach((tl) => tl.kill());
            activeTimelines.length = 0;
            gsap.set(parallaxEl, { clearProps: 'transform' });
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
      className="services-quality"
      aria-labelledby="services-quality-heading"
    >
      <div className="container">
        {/* Section Metadata */}
        <header className="services-quality__header">
          <div className="services-quality__meta">
            <span className="services-quality__meta-item services-quality__meta-label">
              <span className="services-quality__marker" aria-hidden="true" />
              <span>05 / OUR COMMITMENT</span>
            </span>
            <span className="services-quality__meta-item services-quality__meta-tag">
              QUALITY / INTEGRITY
            </span>
          </div>
          <div className="services-quality__divider" aria-hidden="true" />
        </header>

        {/* Editorial Introduction */}
        <div className="services-quality__intro">
          <p className="services-quality__eyebrow">
            CONSIDERED IN EVERY DETAIL
          </p>
          <h2
            id="services-quality-heading"
            className="services-quality__headline"
          >
            <span className="services-quality__headline-mask">
              <span className="services-quality__headline-inner">
                Quality is built in.
              </span>
            </span>
            <span className="services-quality__headline-mask">
              <span className="services-quality__headline-inner services-quality__headline-accent">
                Not added later.
              </span>
            </span>
          </h2>
          <p className="services-quality__subtext">
            Quality is shaped through considered decisions, coordinated
            execution, and attention to the details that influence the built
            environment.
          </p>
        </div>

        {/* Asymmetric Editorial Composition (46fr Portrait Photo / 54fr Commitments) */}
        <div className="services-quality__grid">
          <figure className="services-quality__figure">
            <div ref={maskRef} className="services-quality__media-mask">
              <div ref={parallaxRef} className="services-quality__image-parallax">
                <div ref={revealRef} className="services-quality__image-reveal">
                  <img
                    src={materialImg}
                    alt="Architectural concrete staircase steps and balustrade with crisp geometric shadow lines under natural daylight"
                    width={1200}
                    height={1500}
                    loading="lazy"
                    decoding="async"
                    className="services-quality__image"
                  />
                </div>
              </div>
            </div>
            <figcaption className="services-quality__figcaption">
              <span className="services-quality__caption-code">
                FIG 05.01 / MATERIAL STUDY
              </span>
              <span>FORM / TEXTURE / DETAIL</span>
            </figcaption>
          </figure>

          <div>
            <ol className="services-quality__list">
              {COMMITMENT_ENTRIES.map((entry) => (
                <li key={entry.index} className="services-quality__item">
                  <div
                    className="services-quality__item-divider"
                    aria-hidden="true"
                  />
                  <div className="services-quality__item-row">
                    <span className="services-quality__item-index">
                      {entry.index}
                    </span>
                    <div className="services-quality__item-content">
                      <h3 className="services-quality__item-title">
                        <span className="services-quality__item-title-mask">
                          <span className="services-quality__item-title-inner">
                            {entry.title}
                          </span>
                        </span>
                      </h3>
                      <p className="services-quality__item-desc">
                        {entry.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="services-quality__bottom-rule" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
