import { useEffect, useRef } from 'react';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import foundationImg from '@/assets/images/journey-foundation.webp';
import capabilityImg from '@/assets/images/journey-capability.webp';
import evolutionImg from '@/assets/images/journey-evolution.webp';
import futureImg from '@/assets/images/journey-future.webp';
import './AboutJourney.css';

interface JourneyChapter {
  index: string;
  title: string;
  lead: string;
  description: string;
  image: string;
  alt: string;
  figureCode: string;
  studyLabel: string;
  credit: {
    creator: string;
    sourceUrl: string;
    licenseName: string;
    licenseUrl: string;
    adaptationNote: string;
  };
}

// Proposed prototype brand copy — conceptual chapters pending business approval.
const JOURNEY_CHAPTERS: readonly JourneyChapter[] = [
  {
    index: '01',
    title: 'The Foundation',
    lead: 'Establishing a purpose.',
    description:
      'Every journey begins with a clear intention. Our approach to construction is rooted in thoughtful planning, responsible decisions, and respect for the foundations on which lasting structures are built.',
    image: foundationImg,
    alt: 'Interlocking steel rebar lattice grid prepared inside timber formwork prior to concrete foundation pouring',
    figureCode: 'FIG 05.01',
    studyLabel: 'FOUNDATION STUDY',
    credit: {
      creator: 'Dig deeper',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Rebar_lattice_prior_to_the_pouring_of_a_concrete_driveway.jpg',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      adaptationNote:
        'Cropped to 3:2, resized to 1280×854 WebP, and tone-balanced (shared under CC BY-SA 4.0).',
    },
  },
  {
    index: '02',
    title: 'Building Capability',
    lead: 'Strengthening our approach.',
    description:
      'We believe capability develops through continuous learning, collaboration, and a deeper understanding of the relationship between architectural vision and practical execution.',
    image: capabilityImg,
    alt: 'Structural steel beam and column framework rising against a neutral sky during building assembly',
    figureCode: 'FIG 05.02',
    studyLabel: 'STRUCTURAL FRAMEWORK',
    credit: {
      creator: 'Wikideas1',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Steel_frame_structure.jpg',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      adaptationNote: 'Cropped to 3:2, resized to 1280×854 WebP, tone-balanced.',
    },
  },
  {
    index: '03',
    title: 'Evolving with Purpose',
    lead: 'Learning through every challenge.',
    description:
      'Every new challenge offers an opportunity to refine our thinking. We value adaptability, technical understanding, and the pursuit of more considered construction practices.',
    image: evolutionImg,
    alt: 'Architectural concrete facade detail highlighting geometric lines and structural precision',
    figureCode: 'FIG 05.03',
    studyLabel: 'FACADE GEOMETRY',
    credit: {
      creator: 'Tim1965',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:1800_I_Street_NW_-_International_Square_-_Washington_DC_-_concrete_detail.JPG',
      licenseName: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      adaptationNote:
        'Resized to 1280×854 WebP and tone-balanced (shared under CC BY-SA 3.0).',
    },
  },
  {
    index: '04',
    title: 'Looking Forward',
    lead: 'Building for what comes next.',
    description:
      'Our focus remains on the future — creating meaningful spaces through thoughtful innovation, responsible construction, and an enduring commitment to quality.',
    image: futureImg,
    alt: 'Contemporary completed concrete architecture bathed in natural daylight',
    figureCode: 'FIG 05.04',
    studyLabel: 'ARCHITECTURAL FORM',
    credit: {
      creator: 'Lance Anderson',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Concrete_architecture_(Unsplash).jpg',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      adaptationNote: 'Resized to 1280×854 WebP and desaturated sky tones.',
    },
  },
];

const DESKTOP_PARALLAX_QUERY =
  '(min-width: 961px) and (hover: hover) and (pointer: fine)';

type ImageLoadState = 'pending' | 'decoding' | 'loaded' | 'failed';

function computeMarkerThresholds(
  railTrackEl: HTMLElement,
  nodeEls: HTMLElement[],
): number[] {
  const trackRect = railTrackEl.getBoundingClientRect();
  const trackTop = trackRect.top;
  const trackHeight = Math.max(1, trackRect.height);

  return nodeEls.map((node) => {
    const nodeRect = node.getBoundingClientRect();
    const nodeCenter = nodeRect.top + nodeRect.height / 2;
    const ratio = (nodeCenter - trackTop) / trackHeight;
    return Math.min(1, Math.max(0, ratio));
  });
}

export function AboutJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const railTrackRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const maskRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgStateRef = useRef<ImageLoadState[]>([
    'pending',
    'pending',
    'pending',
    'pending',
  ]);
  const pendingRevealRef = useRef<((() => void) | undefined)[]>([]);
  const contextGenRef = useRef(0);

  const startedRef = useRef({
    header: false,
    intro: false,
    chapters: [false, false, false, false],
    images: [false, false, false, false],
    closing: false,
  });

  // Track lazy-loaded image readiness, decode state, and failure fallback
  useEffect(() => {
    let active = true;
    const cleanups: (() => void)[] = [];

    const clearFailedMask = (idx: number, img: HTMLImageElement) => {
      const mask = maskRefs.current[idx];
      if (mask) gsap.set(mask, { clearProps: 'clipPath' });
      gsap.set(img, { clearProps: 'transform' });
      startedRef.current.images[idx] = true;
      pendingRevealRef.current[idx] = undefined;
    };

    const handleLoaded = async (idx: number, img: HTMLImageElement) => {
      if (!active) return;
      if (img.naturalWidth === 0) {
        imgStateRef.current[idx] = 'failed';
        clearFailedMask(idx, img);
        return;
      }

      imgStateRef.current[idx] = 'decoding';
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Ignore decode rejection if image still has valid dimensions
      }

      if (!active) return;
      if (img.naturalWidth === 0) {
        imgStateRef.current[idx] = 'failed';
        clearFailedMask(idx, img);
        return;
      }

      imgStateRef.current[idx] = 'loaded';
      const pending = pendingRevealRef.current[idx];
      if (pending) {
        pendingRevealRef.current[idx] = undefined;
        pending();
      }
    };

    imgRefs.current.forEach((img, idx) => {
      if (!img) return;

      if (img.complete) {
        if (img.naturalWidth > 0) {
          void handleLoaded(idx, img);
        } else {
          imgStateRef.current[idx] = 'failed';
          clearFailedMask(idx, img);
        }
      } else {
        const onLoad = () => {
          void handleLoaded(idx, img);
        };
        const onError = () => {
          if (!active) return;
          imgStateRef.current[idx] = 'failed';
          clearFailedMask(idx, img);
        };
        img.addEventListener('load', onLoad, { once: true });
        img.addEventListener('error', onError, { once: true });
        cleanups.push(() => {
          img.removeEventListener('load', onLoad);
          img.removeEventListener('error', onError);
        });
      }
    });

    return () => {
      active = false;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const listEl = listRef.current;
      const railTrack = railTrackRef.current;
      const railFill = railFillRef.current;
      if (!section || !listEl || !railTrack || !railFill) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktopParallax: DESKTOP_PARALLAX_QUERY,
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktopParallax, reduceMotion } = context.conditions ?? {};
          const activeGen = ++contextGenRef.current;
          const chapterEls = gsap.utils.toArray<HTMLElement>(
            '.about-journey__chapter',
            section,
          );
          const nodeEls = chapterEls
            .map((el) => el.querySelector<HTMLElement>('.about-journey__node'))
            .filter((n): n is HTMLElement => n !== null);

          const activeRevealTimelines: gsap.core.Timeline[] = [];

          if (reduceMotion) {
            startedRef.current = {
              header: true,
              intro: true,
              chapters: [true, true, true, true],
              images: [true, true, true, true],
              closing: true,
            };
            pendingRevealRef.current = [];
            section.dataset.parallax = 'false';
            section.dataset.chapterBoundaries = 'static';
            gsap.set(railFill, { scaleY: 1 });
            chapterEls.forEach((el) => {
              el.dataset.active = 'true';
            });
            gsap.set('.about-journey__media-mask', { clearProps: 'clipPath' });
            gsap.set('.about-journey__img', { clearProps: 'transform' });
            gsap.set('.about-journey__media-parallax', {
              clearProps: 'transform',
            });
            return;
          }

          section.dataset.parallax = isDesktopParallax ? 'true' : 'false';

          // A. Editorial Entrance
          if (!startedRef.current.header) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.header = true;
                },
                scrollTrigger: {
                  trigger: '.about-journey__header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-journey__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-journey__divider',
                {
                  scaleX: 0,
                  duration: 0.95,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          if (!startedRef.current.intro) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.intro = true;
                },
                scrollTrigger: {
                  trigger: '.about-journey__intro',
                  start: 'top 84%',
                  once: true,
                },
              })
              .from('.about-journey__eyebrow', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-journey__headline-inner',
                {
                  yPercent: 105,
                  duration: 0.85,
                  stagger: 0.14,
                  clearProps: 'transform',
                },
                0.08,
              )
              .from(
                '.about-journey__subtext',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.26,
              );
          }

          // B. Geometric Rail Progression & Authoritative Marker Synchronization
          let thresholds = computeMarkerThresholds(railTrack, nodeEls);
          section.dataset.chapterBoundaries = thresholds
            .map((t) => t.toFixed(3))
            .join(',');

          let lastActiveMask = -1;
          const syncActiveChapters = (animatedProgress: number) => {
            let mask = 0;
            thresholds.forEach((threshold, idx) => {
              if (animatedProgress > 0 && animatedProgress >= threshold) {
                mask |= 1 << idx;
              }
            });
            if (mask === lastActiveMask) return;
            lastActiveMask = mask;
            chapterEls.forEach((el, idx) => {
              el.dataset.active = (mask & (1 << idx)) !== 0 ? 'true' : 'false';
            });
          };

          gsap.set(railFill, { scaleY: 0 });
          let railTween: gsap.core.Tween | undefined;
          railTween = gsap.to(railFill, {
            scaleY: 1,
            ease: 'none',
            onUpdate() {
              syncActiveChapters(this.progress());
            },
            scrollTrigger: {
              trigger: railTrack,
              start: 'top 65%',
              end: 'bottom 65%',
              scrub: 0.65,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                thresholds = computeMarkerThresholds(railTrack, nodeEls);
                section.dataset.chapterBoundaries = thresholds
                  .map((t) => t.toFixed(3))
                  .join(',');
                syncActiveChapters(
                  railTween ? railTween.progress() : self.progress,
                );
              },
            },
          });

          // C & D. Independent Chapter Typography & Context-Safe Image Reveals
          chapterEls.forEach((chapterEl, idx) => {
            const rule = chapterEl.querySelector('.about-journey__chapter-rule');
            const indexEl = chapterEl.querySelector(
              '.about-journey__chapter-index',
            );
            const titleEl = chapterEl.querySelector(
              '.about-journey__chapter-title',
            );
            const leadEl = chapterEl.querySelector(
              '.about-journey__chapter-lead',
            );
            const descEl = chapterEl.querySelector(
              '.about-journey__chapter-desc',
            );
            const captionEl = chapterEl.querySelector('.about-journey__caption');

            if (!startedRef.current.chapters[idx]) {
              gsap
                .timeline({
                  defaults: { ease: MOTION.ease.architectural },
                  onStart: () => {
                    startedRef.current.chapters[idx] = true;
                  },
                  scrollTrigger: {
                    trigger: chapterEl,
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
                  indexEl,
                  {
                    y: 10,
                    opacity: 0,
                    duration: 0.5,
                    clearProps: 'transform,opacity',
                  },
                  0.08,
                )
                .from(
                  titleEl,
                  {
                    yPercent: 105,
                    duration: 0.8,
                    clearProps: 'transform',
                  },
                  0.12,
                )
                .from(
                  [leadEl, descEl, captionEl],
                  {
                    y: 14,
                    opacity: 0,
                    duration: 0.6,
                    stagger: 0.06,
                    clearProps: 'transform,opacity',
                  },
                  0.22,
                );
            }

            const maskEl = maskRefs.current[idx];
            const parallaxEl = chapterEl.querySelector<HTMLElement>(
              '.about-journey__media-parallax',
            );
            const imgEl = imgRefs.current[idx];

            if (maskEl && imgEl) {
              if (startedRef.current.images[idx]) {
                // Ensure completed or interrupted reveals settle into a visible state
                gsap.set(maskEl, { clearProps: 'clipPath' });
                gsap.set(imgEl, { clearProps: 'transform' });
              } else if (imgStateRef.current[idx] === 'failed') {
                gsap.set(maskEl, { clearProps: 'clipPath' });
                gsap.set(imgEl, { clearProps: 'transform' });
                startedRef.current.images[idx] = true;
              } else {
                gsap.set(maskEl, { clipPath: 'inset(100% 0% 0% 0%)' });
                gsap.set(imgEl, { scale: 1.07 });

                const playReveal = () => {
                  if (
                    contextGenRef.current !== activeGen ||
                    startedRef.current.images[idx]
                  ) {
                    return;
                  }
                  startedRef.current.images[idx] = true;
                  context.add(() => {
                    const tl = gsap
                      .timeline({ defaults: { ease: MOTION.ease.reveal } })
                      .to(maskEl, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        duration: 1.05,
                        clearProps: 'clipPath',
                      })
                      .to(
                        imgEl,
                        {
                          scale: 1,
                          duration: 1.2,
                          clearProps: 'transform',
                        },
                        0,
                      );
                    activeRevealTimelines.push(tl);
                  });
                };

                ScrollTrigger.create({
                  trigger: maskEl,
                  start: 'top 86%',
                  once: true,
                  onEnter: () => {
                    if (contextGenRef.current !== activeGen) return;
                    if (imgStateRef.current[idx] === 'loaded') {
                      playReveal();
                    } else if (imgStateRef.current[idx] === 'failed') {
                      gsap.set(maskEl, { clearProps: 'clipPath' });
                      gsap.set(imgEl, { clearProps: 'transform' });
                      startedRef.current.images[idx] = true;
                    } else {
                      pendingRevealRef.current[idx] = playReveal;
                    }
                  },
                });
              }
            }

            if (isDesktopParallax && parallaxEl && maskEl) {
              gsap.fromTo(
                parallaxEl,
                { yPercent: -3.5 },
                {
                  yPercent: 3.5,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: maskEl,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                },
              );
            }
          });

          // Closing Statement Reveal
          if (!startedRef.current.closing) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.closing = true;
                },
                scrollTrigger: {
                  trigger: '.about-journey__closing',
                  start: 'top 88%',
                  once: true,
                },
              })
              .from('.about-journey__closing-line', {
                yPercent: 105,
                duration: 0.85,
                stagger: 0.14,
                clearProps: 'transform',
              });
          }

          return () => {
            contextGenRef.current += 1;
            pendingRevealRef.current = [];
            activeRevealTimelines.forEach((tl) => tl.kill());
            activeRevealTimelines.length = 0;
            section.dataset.parallax = 'false';
            gsap.set('.about-journey__media-parallax', {
              clearProps: 'transform',
            });
          };
        },
      );

      return () => {
        contextGenRef.current += 1;
        pendingRevealRef.current = [];
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-journey"
      data-parallax="false"
      aria-labelledby="about-journey-heading"
    >
      <div className="container">
        <div className="about-journey__header">
          <div className="about-journey__meta">
            <p className="about-journey__meta-item about-journey__meta-label">
              <span
                className="about-journey__marker-sq"
                aria-hidden="true"
              />
              <span>05 / OUR JOURNEY</span>
            </p>
            <p className="about-journey__meta-item about-journey__meta-tag">
              FOUNDATION / EVOLUTION / FUTURE
            </p>
          </div>
          <div className="about-journey__divider" aria-hidden="true" />
        </div>

        <div className="about-journey__intro">
          <p className="about-journey__eyebrow">THE EVOLUTION OF AAKAR</p>
          <h2 id="about-journey-heading" className="about-journey__headline">
            <span className="about-journey__headline-mask">
              <span className="about-journey__headline-inner">
                Built through experience.
              </span>
            </span>
            <span className="about-journey__headline-mask">
              <span className="about-journey__headline-inner about-journey__headline-accent">
                Driven by what&rsquo;s next.
              </span>
            </span>
          </h2>
          <p className="about-journey__subtext">
            Every meaningful structure begins with a foundation. So does every
            meaningful journey. Our approach is shaped by continuous learning,
            thoughtful decisions, and a commitment to building better.
          </p>
        </div>

        <div className="about-journey__timeline">
          <div className="about-journey__rail" aria-hidden="true">
            <div ref={railTrackRef} className="about-journey__rail-track">
              <div ref={railFillRef} className="about-journey__rail-fill" />
            </div>
          </div>

          <ol ref={listRef} className="about-journey__chapters">
            {JOURNEY_CHAPTERS.map((chapter, idx) => (
              <li
                key={chapter.index}
                className="about-journey__chapter"
                data-active="false"
              >
                <span className="about-journey__node" aria-hidden="true" />
                <div className="about-journey__chapter-grid">
                  <div className="about-journey__narrative">
                    <div
                      className="about-journey__chapter-rule"
                      aria-hidden="true"
                    />
                    <span
                      className="about-journey__chapter-index"
                      aria-hidden="true"
                    >
                      {chapter.index}
                    </span>
                    <div className="about-journey__chapter-title-mask">
                      <h3 className="about-journey__chapter-title">
                        {chapter.title}
                      </h3>
                    </div>
                    <p className="about-journey__chapter-lead">{chapter.lead}</p>
                    <p className="about-journey__chapter-desc">
                      {chapter.description}
                    </p>
                  </div>

                  <figure className="about-journey__figure">
                    <div
                      ref={(el) => {
                        maskRefs.current[idx] = el;
                      }}
                      className="about-journey__media-mask"
                    >
                      <div className="about-journey__media-parallax">
                        <img
                          ref={(el) => {
                            imgRefs.current[idx] = el;
                          }}
                          src={chapter.image}
                          alt={chapter.alt}
                          width={1280}
                          height={854}
                          loading="lazy"
                          decoding="async"
                          className="about-journey__img"
                        />
                      </div>
                    </div>
                    <figcaption className="about-journey__caption">
                      <span>
                        {chapter.figureCode} / {chapter.studyLabel}
                      </span>
                      <span className="about-journey__caption-secondary">
                        CONCEPTUAL STUDY
                      </span>
                    </figcaption>
                  </figure>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="about-journey__closing">
          <p className="about-journey__closing-text">
            <span className="about-journey__headline-mask">
              <span className="about-journey__closing-line">
                Always building.
              </span>
            </span>
            <span className="about-journey__headline-mask">
              <span className="about-journey__closing-line about-journey__closing-accent">
                Always evolving.
              </span>
            </span>
          </p>

          <details className="about-journey__credits">
            <summary className="about-journey__credits-summary">
              <span
                className="about-journey__credits-indicator"
                aria-hidden="true"
              />
              <span>Conceptual Photography Credits &amp; Licensing</span>
            </summary>
            <ul className="about-journey__credits-list">
              {JOURNEY_CHAPTERS.map((chapter) => (
                <li key={chapter.index}>
                  <strong>{chapter.figureCode}</strong> — Photo by{' '}
                  {chapter.credit.creator} (
                  <a
                    href={chapter.credit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Wikimedia Commons
                  </a>
                  ),{' '}
                  <a
                    href={chapter.credit.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {chapter.credit.licenseName}
                  </a>
                  . {chapter.credit.adaptationNote}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
