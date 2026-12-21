import { useEffect, useRef } from 'react';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import primaryImg from '@/assets/images/people-collaboration.webp';
import secondaryImg from '@/assets/images/people-plans.webp';
import './AboutPeople.css';

interface LeadershipPrinciple {
  index: string;
  title: string;
  description: string;
}

// Proposed prototype brand copy — conceptual principles pending business approval.
const LEADERSHIP_PRINCIPLES: readonly LeadershipPrinciple[] = [
  {
    index: '01',
    title: 'Technical Expertise',
    description:
      'Considered decisions grounded in practical knowledge and technical understanding.',
  },
  {
    index: '02',
    title: 'Shared Responsibility',
    description:
      'A collaborative approach that values clarity, accountability, and mutual respect.',
  },
  {
    index: '03',
    title: 'Collective Progress',
    description:
      'Continuous learning and a commitment to improving how we plan and build.',
  },
];

const PHOTO_CREDITS = [
  {
    figure: 'FIG 06.01',
    creator: 'Tima Miroshnichenko',
    sourceUrl: 'https://www.pexels.com/photo/6615107/',
    licenseName: 'Pexels License',
    licenseUrl: 'https://www.pexels.com/license/',
    adaptationNote:
      'Cropped to 3:2, resized to 1280×854 WebP, and tone-balanced.',
  },
  {
    figure: 'FIG 06.02',
    creator: 'Tima Miroshnichenko',
    sourceUrl: 'https://www.pexels.com/photo/6615190/',
    licenseName: 'Pexels License',
    licenseUrl: 'https://www.pexels.com/license/',
    adaptationNote:
      'Cropped to 4:3, resized to 1000×750 WebP, and tone-balanced.',
  },
] as const;

const DESKTOP_PARALLAX_QUERY =
  '(min-width: 961px) and (hover: hover) and (pointer: fine)';

type ImageLoadState = 'pending' | 'decoding' | 'loaded' | 'failed';

export function AboutPeople() {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const maskRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgStateRef = useRef<ImageLoadState[]>(['pending', 'pending']);
  const pendingRevealRef = useRef<((() => void) | undefined)[]>([]);
  const contextGenRef = useRef(0);

  const startedRef = useRef({
    header: false,
    intro: false,
    narrative: false,
    images: [false, false],
    principles: [false, false, false],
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
        // Proceed if decoded dimensions remain valid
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
        const onLoad = () => void handleLoaded(idx, img);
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
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktopParallax: DESKTOP_PARALLAX_QUERY,
          isDesktopLayout: '(min-width: 961px)',
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktopParallax, isDesktopLayout, reduceMotion } =
            context.conditions ?? {};
          const activeGen = ++contextGenRef.current;
          const activeRevealTimelines: gsap.core.Timeline[] = [];

          if (reduceMotion) {
            startedRef.current = {
              header: true,
              intro: true,
              narrative: true,
              images: [true, true],
              principles: [true, true, true],
            };
            pendingRevealRef.current = [];
            section.dataset.parallax = 'false';
            gsap.set('.about-people__media-mask', { clearProps: 'clipPath' });
            gsap.set('.about-people__img', { clearProps: 'transform' });
            gsap.set('.about-people__media-parallax', {
              clearProps: 'transform',
            });
            return;
          }

          section.dataset.parallax = isDesktopParallax ? 'true' : 'false';

          // A. Metadata Entrance
          if (!startedRef.current.header) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.header = true;
                },
                scrollTrigger: {
                  trigger: '.about-people__header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-people__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-people__divider',
                {
                  scaleX: 0,
                  duration: 0.9,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // B. Editorial Headline & Intro Entrance
          if (!startedRef.current.intro) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.intro = true;
                },
                scrollTrigger: {
                  trigger: '.about-people__intro',
                  start: 'top 84%',
                  once: true,
                },
              })
              .from('.about-people__eyebrow', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-people__headline-inner',
                {
                  yPercent: 105,
                  duration: 0.85,
                  stagger: 0.14,
                  clearProps: 'transform',
                },
                0.08,
              )
              .from(
                '.about-people__subtext',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.26,
              );
          }

          // D. Secondary Narrative Sequence (independent from primary image)
          if (!startedRef.current.narrative) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.narrative = true;
                },
                scrollTrigger: {
                  trigger: '.about-people__narrative',
                  start: 'top 85%',
                  once: true,
                },
              })
              .from('.about-people__narrative-rule', {
                scaleX: 0,
                duration: 0.85,
                clearProps: 'transform',
              })
              .from(
                '.about-people__narrative-title',
                {
                  yPercent: 105,
                  duration: 0.8,
                  clearProps: 'transform',
                },
                0.1,
              )
              .from(
                '.about-people__narrative-copy',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.22,
              );
          }

          // C, D & E. Primary & Secondary Image Reveals + Desktop Parallax
          [0, 1].forEach((idx) => {
            const maskEl = maskRefs.current[idx];
            const imgEl = imgRefs.current[idx];
            const parallaxEl = maskEl?.querySelector<HTMLElement>(
              '.about-people__media-parallax',
            );

            if (maskEl && imgEl) {
              if (startedRef.current.images[idx]) {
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
                        duration: 1.15,
                        clearProps: 'clipPath',
                      })
                      .to(
                        imgEl,
                        {
                          scale: 1,
                          duration: 1.25,
                          clearProps: 'transform',
                        },
                        0,
                      );
                    activeRevealTimelines.push(tl);
                  });
                };

                ScrollTrigger.create({
                  trigger: maskEl,
                  start: 'top 85%',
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

          // F. Collective Leadership Principles
          const principleEls = gsap.utils.toArray<HTMLElement>(
            '.about-people__principle',
            section,
          );
          principleEls.forEach((item, idx) => {
            if (startedRef.current.principles[idx]) return;
            const sep = item.querySelector('.about-people__principle-sep');
            const indexEl = item.querySelector('.about-people__principle-index');
            const titleEl = item.querySelector('.about-people__principle-title');
            const descEl = item.querySelector('.about-people__principle-desc');

            const tl = gsap.timeline({
              defaults: { ease: MOTION.ease.architectural },
              onStart: () => {
                startedRef.current.principles[idx] = true;
              },
              scrollTrigger: {
                trigger: item,
                start: 'top 86%',
                once: true,
              },
            });

            if (sep) {
              tl.from(sep, {
                ...(isDesktopLayout ? { scaleY: 0 } : { scaleX: 0 }),
                duration: 0.85,
                clearProps: 'transform',
              });
            }

            tl.from(
              [indexEl, titleEl, descEl],
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                stagger: 0.06,
                clearProps: 'transform,opacity',
              },
              sep ? 0.1 : 0,
            );
          });

          return () => {
            contextGenRef.current += 1;
            pendingRevealRef.current = [];
            activeRevealTimelines.forEach((tl) => tl.kill());
            activeRevealTimelines.length = 0;
            section.dataset.parallax = 'false';
            gsap.set('.about-people__media-parallax', {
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
      className="about-people"
      data-parallax="false"
      aria-labelledby="about-people-heading"
    >
      <div className="container">
        <div className="about-people__header">
          <div className="about-people__meta">
            <p className="about-people__meta-item about-people__meta-label">
              <span className="about-people__marker-sq" aria-hidden="true" />
              <span>06 / OUR PEOPLE</span>
            </p>
            <p className="about-people__meta-item about-people__meta-tag">
              PEOPLE / PURPOSE / LEADERSHIP
            </p>
          </div>
          <div className="about-people__divider" aria-hidden="true" />
        </div>

        <div className="about-people__intro">
          <p className="about-people__eyebrow">THE PEOPLE BEHIND THE PROCESS</p>
          <h2 id="about-people-heading" className="about-people__headline">
            <span className="about-people__headline-mask">
              <span className="about-people__headline-inner">
                Great structures begin
              </span>
            </span>
            <span className="about-people__headline-mask">
              <span className="about-people__headline-inner about-people__headline-accent">
                with great people.
              </span>
            </span>
          </h2>
          <p className="about-people__subtext">
            Behind every considered structure is a collective effort — shaped by
            technical understanding, collaboration, and a shared commitment to
            doing things well.
          </p>
        </div>

        <div className="about-people__spread">
          <figure className="about-people__figure about-people__figure--primary">
            <div
              ref={(el) => {
                maskRefs.current[0] = el;
              }}
              className="about-people__media-mask about-people__media-mask--primary"
            >
              <div className="about-people__media-parallax">
                <img
                  ref={(el) => {
                    imgRefs.current[0] = el;
                  }}
                  src={primaryImg}
                  alt="Three architectural professionals gathered at a studio worktable reviewing a building scale model and printed floor plans"
                  width={1280}
                  height={854}
                  loading="lazy"
                  decoding="async"
                  className="about-people__img"
                />
              </div>
            </div>
            <figcaption className="about-people__caption">
              <span>FIG 06.01 / COLLABORATIVE PRACTICE</span>
              <span>CONCEPTUAL STUDY</span>
            </figcaption>
          </figure>

          <div className="about-people__secondary-col">
            <div className="about-people__narrative">
              <div
                className="about-people__narrative-rule"
                aria-hidden="true"
              />
              <div className="about-people__narrative-title-mask">
                <h3 className="about-people__narrative-title">
                  Built on collective expertise.
                </h3>
              </div>
              <p className="about-people__narrative-copy">
                Different perspectives strengthen the way we think, plan, and
                build. We believe responsible leadership begins with listening,
                sharing knowledge, and bringing clarity to every stage of the
                construction process.
              </p>
            </div>

            <figure className="about-people__figure about-people__figure--secondary">
              <div
                ref={(el) => {
                  maskRefs.current[1] = el;
                }}
                className="about-people__media-mask about-people__media-mask--secondary"
              >
                <div className="about-people__media-parallax">
                  <img
                    ref={(el) => {
                      imgRefs.current[1] = el;
                    }}
                    src={secondaryImg}
                    alt="Close-up of hands using a transparent drafting ruler and mechanical pencil over printed architectural floor plans"
                    width={1000}
                    height={750}
                    loading="lazy"
                    decoding="async"
                    className="about-people__img"
                  />
                </div>
              </div>
              <figcaption className="about-people__caption">
                <span>FIG 06.02 / SHARED KNOWLEDGE</span>
                <span>CONCEPTUAL STUDY</span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="about-people__principles-wrap">
          <ol className="about-people__principles">
            {LEADERSHIP_PRINCIPLES.map((item, idx) => (
              <li key={item.index} className="about-people__principle">
                {idx > 0 && (
                  <div
                    className="about-people__principle-sep"
                    aria-hidden="true"
                  />
                )}
                <span
                  className="about-people__principle-index"
                  aria-hidden="true"
                >
                  {item.index}
                </span>
                <h3 className="about-people__principle-title">{item.title}</h3>
                <p className="about-people__principle-desc">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <details className="about-people__credits">
          <summary className="about-people__credits-summary">
            <span
              className="about-people__credits-indicator"
              aria-hidden="true"
            />
            <span>Conceptual Photography Credits &amp; Licensing</span>
          </summary>
          <ul className="about-people__credits-list">
            {PHOTO_CREDITS.map((credit) => (
              <li key={credit.figure}>
                <strong>{credit.figure}</strong> — Photo by {credit.creator} (
                <a href={credit.sourceUrl} target="_blank" rel="noreferrer">
                  Pexels
                </a>
                ),{' '}
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer">
                  {credit.licenseName}
                </a>
                . {credit.adaptationNote}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
