import { useEffect, useRef, useState } from 'react';
import processConstruction from '@/assets/images/process-construction.webp';
import processDelivery from '@/assets/images/process-delivery.webp';
import processDiscover from '@/assets/images/process-discover.webp';
import processPlanning from '@/assets/images/process-planning.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './ConstructionProcess.css';

interface ProcessStage {
  index: string;
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  imageCaption: string;
}

// Proposed brand-positioning process stages — confirm final copy with business.
const PROCESS_STAGES: readonly ProcessStage[] = [
  {
    index: '01',
    label: 'DISCOVER & UNDERSTAND',
    title: 'Understanding the vision.',
    description:
      'Every project begins with listening. We explore your requirements, understand the site, and establish a clear direction for the spaces we will create together.',
    image: processDiscover,
    alt: 'Architect hand-sketching structural elevation drawings with a scale ruler on a studio desk',
    imageCaption: 'THE FOUNDATION OF EVERY IDEA',
  },
  {
    index: '02',
    label: 'PLAN & ENGINEER',
    title: 'Turning ideas into structure.',
    description:
      'Architectural thinking and engineering considerations come together to define materials, construction strategies, and a coordinated project roadmap.',
    image: processPlanning,
    alt: 'Detailed architectural scale model positioned in front of technical structural grid drawings',
    imageCaption: 'PRECISION BEFORE EXECUTION',
  },
  {
    index: '03',
    label: 'BUILD & EXECUTE',
    title: 'Bringing the vision to life.',
    description:
      'With careful coordination, attention to detail, and a focus on craftsmanship, the planned structure begins to take physical form.',
    image: processConstruction,
    alt: 'Precast concrete structural wall panel being lifted into place by crane on an active construction site',
    imageCaption: 'PURPOSE IN EVERY DETAIL',
  },
  {
    index: '04',
    label: 'DELIVER & BEYOND',
    title: 'Built for what comes next.',
    description:
      'The journey concludes with attention to finishing details and a thoughtful handover, creating spaces intended to serve their purpose for years to come.',
    image: processDelivery,
    alt: 'Completed board-formed concrete and masonry architectural structure in natural daylight',
    imageCaption: 'BUILT TO ENDURE',
  },
];

const PINNED_DESKTOP_QUERY =
  '(min-width: 1025px) and (min-height: 680px) and (hover: hover) and (pointer: fine)';

export function ConstructionProcess() {
  const [fitRevision, setFitRevision] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef<(HTMLLIElement | null)[]>([]);

  const activeStageRef = useRef(0);
  const isPinnedActiveRef = useRef(false);
  const readyImagesRef = useRef<Set<string>>(new Set());
  const failedImagesRef = useRef<Set<string>>(new Set());

  // Near-viewport image preparation with load/error tracking
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    const loaders: HTMLImageElement[] = [];

    const warmImages = () => {
      PROCESS_STAGES.forEach((stage) => {
        if (
          readyImagesRef.current.has(stage.image) ||
          failedImagesRef.current.has(stage.image)
        ) {
          return;
        }

        const img = new Image();
        img.onload = () => {
          if (cancelled) return;
          if (img.naturalWidth > 0) {
            readyImagesRef.current.add(stage.image);
            if (typeof img.decode === 'function') {
              img.decode().catch(() => {});
            }
          } else {
            failedImagesRef.current.add(stage.image);
          }
        };
        img.onerror = () => {
          if (!cancelled) {
            failedImagesRef.current.add(stage.image);
          }
        };
        img.src = stage.image;
        loaders.push(img);
      });
    };

    if (!('IntersectionObserver' in window)) {
      warmImages();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          if (!cancelled) warmImages();
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );

    observer.observe(section);

    return () => {
      cancelled = true;
      observer.disconnect();
      loaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  // Re-evaluate desktop viewport fit on resize, zoom, or font readiness without pin-spacer loops
  useEffect(() => {
    let resizeTimer: number | undefined;

    const evaluateFit = () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      const eligible =
        window.matchMedia(PINNED_DESKTOP_QUERY).matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!eligible) {
        if (isPinnedActiveRef.current) {
          setFitRevision((n) => n + 1);
        }
        return;
      }

      const prevLayout = section.dataset.layout;
      section.dataset.layout = 'pinned';
      const fits = stage.scrollHeight <= window.innerHeight + 8;
      section.dataset.layout = prevLayout ?? 'vertical';

      if (fits !== isPinnedActiveRef.current) {
        setFitRevision((n) => n + 1);
      }
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(evaluateFit, 160);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    document.fonts?.ready.then(evaluateFit).catch(() => {});

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isPinnedDesktop: PINNED_DESKTOP_QUERY,
          isVertical:
            '(max-width: 1024.98px), (max-height: 679.98px), (hover: none), (pointer: coarse)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isPinnedDesktop, reduceMotion } = context.conditions ?? {};

          const setDiscreteStageUI = (nextStage: number) => {
            if (counterRef.current) {
              counterRef.current.textContent = `0${nextStage + 1} / 0${PROCESS_STAGES.length}`;
            }
            labelRefs.current.forEach((el, idx) => {
              el?.classList.toggle('is-active', idx === nextStage);
            });
            activeStageRef.current = nextStage;
          };

          setDiscreteStageUI(0);
          section.dataset.layout = 'vertical';
          isPinnedActiveRef.current = false;

          if (reduceMotion) {
            if (progressFillRef.current) {
              gsap.set(progressFillRef.current, { scaleX: 1 });
            }
            return;
          }

          if (progressFillRef.current) {
            gsap.set(progressFillRef.current, { scaleX: 0 });
          }

          // Section Editorial Introduction
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.process-section__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.process-section__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.process-section__divider',
              {
                scaleX: 0,
                duration: 0.95,
                clearProps: 'transform',
              },
              0.1,
            );

          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.process-section__headline',
                start: 'top 84%',
                once: true,
              },
            })
            .from('.process-section__headline-inner', {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.14,
              clearProps: 'transform',
            })
            .from(
              '.process-section__subtext',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.26,
            );

          let canUsePinnedLayout = false;
          if (isPinnedDesktop) {
            section.dataset.layout = 'pinned';
            canUsePinnedLayout = stage.scrollHeight <= window.innerHeight + 8;
            if (!canUsePinnedLayout) {
              section.dataset.layout = 'vertical';
            }
          }

          isPinnedActiveRef.current = canUsePinnedLayout;

          if (canUsePinnedLayout) {
            const entranceTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: stage,
                  start: 'top 80%',
                  once: true,
                },
              })
              .fromTo(
                '.process-section__visual-reveal',
                { clipPath: 'inset(100% 0% 0% 0%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1.15,
                  ease: MOTION.ease.reveal,
                  clearProps: 'clipPath',
                },
                0,
              )
              .from(
                '.process-section__narrative-enter',
                {
                  y: 18,
                  opacity: 0,
                  duration: 0.75,
                  clearProps: 'transform,opacity',
                },
                0.18,
              );

            const imageLayers = gsap.utils.toArray<HTMLElement>(
              '.process-section__layer',
              stage,
            );
            const imageEls = gsap.utils.toArray<HTMLElement>(
              '.process-section__layer-img',
              stage,
            );
            const captionEls = gsap.utils.toArray<HTMLElement>(
              '.process-section__desktop-caption',
              stage,
            );
            const narrativeItems = gsap.utils.toArray<HTMLElement>(
              '.process-section__stage-item',
              stage,
            );
            const titleInners = narrativeItems.map((item) =>
              item.querySelector('.process-section__stage-title-inner'),
            );
            const eyebrowEls = narrativeItems.map((item) =>
              item.querySelector('.process-section__stage-eyebrow'),
            );
            const descEls = narrativeItems.map((item) =>
              item.querySelector('.process-section__stage-desc'),
            );

            // Deterministic initial state for Stage 01
            imageLayers.forEach((layer, idx) => {
              gsap.set(layer, {
                clipPath:
                  idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                zIndex: idx + 1,
              });
            });
            imageEls.forEach((img, idx) => {
              gsap.set(img, { scale: idx === 0 ? 1 : 1.05 });
            });
            captionEls.forEach((cap, idx) => {
              gsap.set(cap, {
                opacity: idx === 0 ? 1 : 0,
                y: idx === 0 ? 0 : 10,
              });
            });
            narrativeItems.forEach((item, idx) => {
              gsap.set(item, {
                opacity: idx === 0 ? 1 : 0,
                pointerEvents: idx === 0 ? 'auto' : 'none',
              });
              gsap.set(titleInners[idx], { yPercent: idx === 0 ? 0 : 105 });
              gsap.set(eyebrowEls[idx], {
                opacity: idx === 0 ? 1 : 0,
                y: idx === 0 ? 0 : 10,
              });
              gsap.set(descEls[idx], {
                opacity: idx === 0 ? 1 : 0,
                y: idx === 0 ? 0 : 12,
              });
            });

            const setProgressScale = progressFillRef.current
              ? gsap.quickSetter(progressFillRef.current, 'scaleX')
              : null;

            const transitionMarkers: number[] = [];

            const masterTl = gsap.timeline({
              onUpdate: () => {
                const progress = masterTl.progress();
                const currentTime = masterTl.time();
                setProgressScale?.(progress);

                let nextStage = 0;
                for (let i = 0; i < transitionMarkers.length; i++) {
                  if (currentTime >= transitionMarkers[i]) {
                    nextStage = i + 1;
                  }
                }

                if (nextStage !== activeStageRef.current) {
                  setDiscreteStageUI(nextStage);
                }
              },
              scrollTrigger: {
                trigger: stage,
                pin: true,
                start: 'top top',
                end: () => `+=${Math.round(window.innerHeight * 2.85)}`,
                scrub: 0.75,
                invalidateOnRefresh: true,
                anticipatePin: 1,
                onEnter: () => {
                  if (entranceTl.progress() < 1) {
                    entranceTl.progress(1);
                  }
                },
              },
            });

            // Initial hold so Stage 01 is immediately readable when pinned
            masterTl.to({}, { duration: 0.4 }, 0);

            for (let i = 0; i < PROCESS_STAGES.length - 1; i++) {
              const startAt = 0.4 + i * 1.1;
              const crossoverTime = startAt + 0.34;
              transitionMarkers.push(crossoverTime);
              masterTl.addLabel(`stage-${i + 2}`, crossoverTime);

              masterTl
                .to(
                  titleInners[i],
                  {
                    yPercent: -105,
                    duration: 0.32,
                    ease: 'power2.in',
                  },
                  startAt,
                )
                .to(
                  [eyebrowEls[i], descEls[i]],
                  {
                    opacity: 0,
                    y: -10,
                    duration: 0.28,
                    ease: 'power2.in',
                  },
                  startAt,
                )
                .to(
                  narrativeItems[i],
                  {
                    opacity: 0,
                    pointerEvents: 'none',
                    duration: 0.08,
                  },
                  startAt + 0.28,
                )
                .to(
                  captionEls[i],
                  {
                    opacity: 0,
                    y: -8,
                    duration: 0.25,
                    ease: 'power2.in',
                  },
                  startAt,
                )
                .fromTo(
                  imageLayers[i + 1],
                  { clipPath: 'inset(100% 0% 0% 0%)' },
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 0.75,
                    ease: 'power3.inOut',
                  },
                  startAt + 0.05,
                )
                .fromTo(
                  imageEls[i + 1],
                  { scale: 1.05 },
                  {
                    scale: 1,
                    duration: 0.85,
                    ease: 'power2.out',
                  },
                  startAt + 0.05,
                )
                .to(
                  imageEls[i],
                  {
                    scale: 1.02,
                    duration: 0.75,
                    ease: 'power2.inOut',
                  },
                  startAt + 0.05,
                )
                .set(
                  narrativeItems[i + 1],
                  { opacity: 1, pointerEvents: 'auto' },
                  crossoverTime,
                )
                .fromTo(
                  eyebrowEls[i + 1],
                  { opacity: 0, y: 10 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.36,
                    ease: 'power3.out',
                  },
                  crossoverTime,
                )
                .fromTo(
                  titleInners[i + 1],
                  { yPercent: 105 },
                  {
                    yPercent: 0,
                    duration: 0.48,
                    ease: 'power3.out',
                  },
                  crossoverTime + 0.04,
                )
                .fromTo(
                  descEls[i + 1],
                  { opacity: 0, y: 12 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.42,
                    ease: 'power3.out',
                  },
                  crossoverTime + 0.1,
                )
                .fromTo(
                  captionEls[i + 1],
                  { opacity: 0, y: 8 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.35,
                    ease: 'power3.out',
                  },
                  crossoverTime + 0.04,
                );
            }

            // Final hold so Stage 04 remains readable before pin release
            masterTl.to({}, { duration: 0.5 });

            return () => {
              section.dataset.layout = 'vertical';
              isPinnedActiveRef.current = false;
              imageLayers.forEach((el) =>
                gsap.set(el, { clearProps: 'clipPath,zIndex' }),
              );
              imageEls.forEach((el) => gsap.set(el, { clearProps: 'transform' }));
              captionEls.forEach((el) =>
                gsap.set(el, { clearProps: 'opacity,transform' }),
              );
              narrativeItems.forEach((el) =>
                gsap.set(el, { clearProps: 'opacity,pointerEvents' }),
              );
              titleInners.forEach((el) =>
                gsap.set(el, { clearProps: 'transform' }),
              );
              eyebrowEls.forEach((el) =>
                gsap.set(el, { clearProps: 'opacity,transform' }),
              );
              descEls.forEach((el) =>
                gsap.set(el, { clearProps: 'opacity,transform' }),
              );
            };
          }

          // Vertical editorial reveals
          const verticalItems = gsap.utils.toArray<HTMLElement>(
            '.process-section__stage-item',
            stage,
          );

          verticalItems.forEach((item) => {
            const rule = item.querySelector('.process-section__mobile-rule');
            const copy = item.querySelector('.process-section__stage-copy');
            const mask = item.querySelector('.process-section__mobile-mask');
            const img = item.querySelector('.process-section__mobile-img');

            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: item,
                  start: 'top 84%',
                  once: true,
                },
              })
              .from(rule, {
                scaleX: 0,
                duration: 0.85,
                clearProps: 'transform',
              })
              .from(
                copy,
                {
                  y: 16,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.1,
              )
              .fromTo(
                mask,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1,
                  ease: MOTION.ease.reveal,
                  clearProps: 'clipPath',
                },
                0.15,
              )
              .fromTo(
                img,
                { scale: 1.06 },
                {
                  scale: 1,
                  duration: 1.15,
                  clearProps: 'transform',
                },
                0.15,
              );
          });

          return () => {
            section.dataset.layout = 'vertical';
            isPinnedActiveRef.current = false;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fitRevision], revertOnUpdate: true },
  );

  const handleImageError = (
    event: React.SyntheticEvent<HTMLImageElement>,
    src: string,
  ) => {
    failedImagesRef.current.add(src);
    event.currentTarget.style.opacity = '0';
  };

  return (
    <section
      ref={sectionRef}
      className="process-section"
      data-layout="vertical"
      aria-labelledby="process-section-heading"
    >
      <div className="container">
        <div className="process-section__header">
          <div className="process-section__meta">
            <p className="process-section__meta-item process-section__meta-label">
              <span className="process-section__marker" aria-hidden="true" />
              <span>06 / HOW WE BUILD</span>
            </p>
            <p className="process-section__meta-item process-section__meta-tag">
              FROM CONCEPT TO COMPLETION
            </p>
          </div>
          <div className="process-section__divider" aria-hidden="true" />
        </div>

        <div className="process-section__intro">
          <h2 id="process-section-heading" className="process-section__headline">
            <span className="process-section__headline-mask">
              <span className="process-section__headline-inner">
                Every great structure
              </span>
            </span>
            <span className="process-section__headline-mask">
              <span className="process-section__headline-inner process-section__headline-accent">
                begins with a process.
              </span>
            </span>
          </h2>
          <p className="process-section__subtext">
            From the first conversation to the final detail, every stage is
            guided by clarity, precision, and purpose.
          </p>
        </div>
      </div>

      <div ref={stageRef} className="container process-section__stage">
        <div className="process-section__visual" aria-hidden="true">
          <div className="process-section__visual-reveal">
            <div className="process-section__visual-frame">
              {PROCESS_STAGES.map((stage, idx) => (
                <div key={stage.index} className="process-section__layer">
                  <img
                    src={stage.image}
                    alt=""
                    width={1200}
                    height={1500}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="process-section__layer-img"
                    onLoad={() => readyImagesRef.current.add(stage.image)}
                    onError={(e) => handleImageError(e, stage.image)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="process-section__desktop-captions">
            {PROCESS_STAGES.map((stage) => (
              <p key={stage.index} className="process-section__desktop-caption">
                <span>{stage.index} —</span>
                <span>{stage.imageCaption}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="process-section__narrative">
          <div className="process-section__narrative-enter">
            <div className="process-section__progress">
              <div className="process-section__progress-top">
                <span ref={counterRef} className="process-section__counter">
                  01 / 0{PROCESS_STAGES.length}
                </span>
                <span className="process-section__progress-label">
                  CONSTRUCTION JOURNEY
                </span>
              </div>
              <div className="process-section__progress-track" aria-hidden="true">
                <span
                  ref={progressFillRef}
                  className="process-section__progress-fill"
                />
              </div>
              <ol className="process-section__stage-pills" aria-hidden="true">
                {PROCESS_STAGES.map((stage, idx) => (
                  <li
                    key={stage.index}
                    ref={(el) => {
                      labelRefs.current[idx] = el;
                    }}
                    className={`process-section__stage-pill${idx === 0 ? ' is-active' : ''}`}
                  >
                    <span>{stage.index}</span>
                    <span>{stage.label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <ol className="process-section__stages">
              {PROCESS_STAGES.map((stage) => (
                <li key={stage.index} className="process-section__stage-item">
                  <div className="process-section__mobile-rule" aria-hidden="true" />

                  <div className="process-section__stage-copy">
                    <p className="process-section__stage-eyebrow">
                      <span className="process-section__stage-index">
                        {stage.index}
                      </span>
                      <span aria-hidden="true">—</span>
                      <span>{stage.label}</span>
                    </p>
                    <h3 className="process-section__stage-title">
                      <span className="process-section__stage-title-mask">
                        <span className="process-section__stage-title-inner">
                          {stage.title}
                        </span>
                      </span>
                    </h3>
                    <p className="process-section__stage-desc">
                      {stage.description}
                    </p>
                  </div>

                  <figure className="process-section__mobile-figure">
                    <div className="process-section__mobile-mask">
                      <img
                        src={stage.image}
                        alt={stage.alt}
                        width={1200}
                        height={1500}
                        loading="lazy"
                        decoding="async"
                        className="process-section__mobile-img"
                      />
                    </div>
                    <figcaption className="process-section__mobile-caption">
                      <span>{stage.index} —</span>
                      <span>{stage.imageCaption}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
