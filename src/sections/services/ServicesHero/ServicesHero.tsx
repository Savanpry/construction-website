import { useEffect, useRef } from 'react';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import heroImg from '@/assets/images/services-hero.webp';
import heroImgMobile from '@/assets/images/services-hero-mobile.webp';
import './ServicesHero.css';

const DESKTOP_SCROLL_QUERY =
  '(min-width: 769px) and (hover: hover) and (pointer: fine)';

const PANEL_INDICES = [0, 1, 2, 3, 4] as const;

type ImageLoadState = 'pending' | 'decoding' | 'loaded' | 'failed';

// Proposed prototype brand copy — confirm final copy with business.
export function ServicesHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaScrollRef = useRef<HTMLDivElement>(null);
  const headlineScrollRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const imgStateRef = useRef<ImageLoadState>('pending');
  const pendingImageRevealRef = useRef<(() => void) | undefined>(undefined);
  const contextGenRef = useRef(0);

  const startedRef = useRef({
    entrance: false,
    image: false,
  });

  // Track hero photograph readiness, decode state, and failure fallback
  useEffect(() => {
    const img = imgRef.current;
    const section = sectionRef.current;
    if (!img || !section) return;
    let active = true;

    const clearCurtainsOnFailure = () => {
      const curtains = section.querySelectorAll('.services-hero__curtain');
      gsap.set(curtains, { scaleY: 0, clearProps: 'transform' });
      gsap.set(img, { clearProps: 'transform' });
      startedRef.current.image = true;
      pendingImageRevealRef.current = undefined;
    };

    const handleLoaded = async () => {
      if (!active) return;
      if (img.naturalWidth === 0) {
        imgStateRef.current = 'failed';
        clearCurtainsOnFailure();
        return;
      }

      imgStateRef.current = 'decoding';
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Proceed if image dimensions remain valid
      }

      if (!active) return;
      if (img.naturalWidth === 0) {
        imgStateRef.current = 'failed';
        clearCurtainsOnFailure();
        return;
      }

      imgStateRef.current = 'loaded';
      const pending = pendingImageRevealRef.current;
      if (pending) {
        pendingImageRevealRef.current = undefined;
        pending();
      }
    };

    if (img.complete) {
      if (img.naturalWidth > 0) {
        void handleLoaded();
      } else {
        imgStateRef.current = 'failed';
        clearCurtainsOnFailure();
      }
      return () => {
        active = false;
      };
    }

    const onLoad = () => void handleLoaded();
    const onError = () => {
      if (!active) return;
      imgStateRef.current = 'failed';
      clearCurtainsOnFailure();
    };

    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });

    return () => {
      active = false;
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const mediaScrollEl = mediaScrollRef.current;
      const headlineScrollEl = headlineScrollRef.current;
      const imgEl = imgRef.current;
      if (!section || !mediaScrollEl || !headlineScrollEl || !imgEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktopScroll: DESKTOP_SCROLL_QUERY,
          isMobile: '(max-width: 768.98px)',
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktopScroll, isMobile, reduceMotion } =
            context.conditions ?? {};
          const activeGen = ++contextGenRef.current;
          const activeTimelines: gsap.core.Timeline[] = [];

          const curtains = gsap.utils.toArray<HTMLElement>(
            '.services-hero__curtain',
            section,
          );

          if (reduceMotion) {
            startedRef.current = { entrance: true, image: true };
            pendingImageRevealRef.current = undefined;
            section.dataset.panelCount = isMobile ? '3' : '5';
            gsap.set(curtains, { scaleY: 0, clearProps: 'transform' });
            gsap.set(imgEl, { clearProps: 'transform' });
            gsap.set([mediaScrollEl, headlineScrollEl], {
              clearProps: 'transform',
            });
            return;
          }

          section.dataset.panelCount = isMobile ? '3' : '5';

          // Coordinated Entrance (~2.25s total without blocking content)
          if (!startedRef.current.entrance) {
            startedRef.current.entrance = true;
            const entranceTl = gsap
              .timeline({ defaults: { ease: MOTION.ease.architectural } })
              // 1. Structural grid drawing
              .from('.services-hero__grid-v', {
                scaleY: 0,
                duration: 0.8,
                stagger: 0.06,
                clearProps: 'transform',
              })
              .from(
                '.services-hero__grid-h',
                {
                  scaleX: 0,
                  duration: 0.85,
                  stagger: 0.1,
                  clearProps: 'transform',
                },
                0.08,
              )
              // 2. Metadata & horizontal divider
              .from(
                '.services-hero__meta-item',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.6,
                  stagger: 0.08,
                  clearProps: 'transform,opacity',
                },
                0.1,
              )
              .from(
                '.services-hero__divider',
                {
                  scaleX: 0,
                  duration: 0.9,
                  clearProps: 'transform',
                },
                0.15,
              )
              // 3. Eyebrow & oversized masked headline reveals (WE BUILD. / BEYOND.)
              .from(
                '.services-hero__eyebrow',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.55,
                  clearProps: 'transform,opacity',
                },
                0.35,
              )
              .from(
                '.services-hero__headline-line',
                {
                  yPercent: 105,
                  duration: 0.95,
                  stagger: 0.16,
                  clearProps: 'transform',
                },
                0.45,
              )
              // 4. Bottom supporting copy & caption
              .from(
                '.services-hero__footer',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.7,
                  clearProps: 'transform,opacity',
                },
                0.85,
              );

            section.dataset.entranceDuration =
              entranceTl.totalDuration().toFixed(2);
            activeTimelines.push(entranceTl);
          }

          // 5 (Desktop) / 3 (Mobile) Staggered Vertical Mask Reveal of Single Photograph
          if (startedRef.current.image) {
            gsap.set(curtains, { scaleY: 0, clearProps: 'transform' });
            gsap.set(imgEl, { clearProps: 'transform' });
          } else if (imgStateRef.current === 'failed') {
            gsap.set(curtains, { scaleY: 0, clearProps: 'transform' });
            gsap.set(imgEl, { clearProps: 'transform' });
            startedRef.current.image = true;
          } else {
            const visibleCurtains = isMobile
              ? curtains.slice(0, 3)
              : curtains;
            gsap.set(visibleCurtains, { scaleY: 1 });
            gsap.set(imgEl, { scale: 1.06 });

            const playImageMasks = () => {
              if (
                contextGenRef.current !== activeGen ||
                startedRef.current.image
              ) {
                return;
              }
              startedRef.current.image = true;
              context.add(() => {
                const imgTl = gsap
                  .timeline({ defaults: { ease: MOTION.ease.reveal } })
                  .to(visibleCurtains, {
                    scaleY: 0,
                    duration: 1.05,
                    stagger: isMobile ? 0.12 : 0.09,
                    clearProps: 'transform',
                  })
                  .to(
                    imgEl,
                    {
                      scale: 1,
                      duration: 1.4,
                      clearProps: 'transform',
                    },
                    0,
                  );
                activeTimelines.push(imgTl);
              });
            };

            if (imgStateRef.current === 'loaded') {
              playImageMasks();
            } else {
              pendingImageRevealRef.current = playImageMasks;
            }
          }

          // Reversible ScrollTrigger Exit Motion (Desktop fine-pointer only)
          if (isDesktopScroll) {
            gsap
              .timeline({
                defaults: { ease: 'none' },
                scrollTrigger: {
                  trigger: section,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              })
              .to(headlineScrollEl, { yPercent: -12 }, 0)
              .to(mediaScrollEl, { scale: 1.08 }, 0);
          }

          return () => {
            contextGenRef.current += 1;
            pendingImageRevealRef.current = undefined;
            activeTimelines.forEach((tl) => tl.kill());
            activeTimelines.length = 0;
            gsap.set([mediaScrollEl, headlineScrollEl], {
              clearProps: 'transform',
            });
          };
        },
      );

      return () => {
        contextGenRef.current += 1;
        pendingImageRevealRef.current = undefined;
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="services-hero"
      data-panel-count="5"
      aria-labelledby="services-hero-heading"
    >
      {/* Full-Bleed Architectural Media Layer */}
      <div className="services-hero__backdrop">
        <div ref={mediaScrollRef} className="services-hero__media-scroll">
          <picture className="services-hero__picture">
            <source
              media="(max-width: 768.98px)"
              srcSet={heroImgMobile}
              type="image/webp"
            />
            <img
              ref={imgRef}
              src={heroImg}
              alt="Monumental exposed concrete architectural wings flanking a central travertine stone plaza with warm natural light and long geometric shadows"
              width={1920}
              height={1080}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="services-hero__image"
            />
          </picture>
        </div>
        <div className="services-hero__scrim" aria-hidden="true" />
        <div className="services-hero__curtains" aria-hidden="true">
          {PANEL_INDICES.map((i) => (
            <div key={i} className="services-hero__curtain" />
          ))}
        </div>
      </div>

      {/* Subtle Architectural Structural Grid */}
      <div className="services-hero__grid-lines" aria-hidden="true">
        <div className="services-hero__grid-cols">
          {PANEL_INDICES.map((i) => (
            <div key={i} className="services-hero__grid-v" />
          ))}
        </div>
        <div className="services-hero__grid-h services-hero__grid-h--upper" />
        <div className="services-hero__grid-h services-hero__grid-h--lower" />
      </div>

      {/* Foreground Editorial Content */}
      <div className="container services-hero__container">
        <div className="services-hero__header">
          <div className="services-hero__meta">
            <p className="services-hero__meta-item services-hero__meta-label">
              <span className="services-hero__marker" aria-hidden="true" />
              <span>01 / OUR CAPABILITIES</span>
            </p>
            <p className="services-hero__meta-item services-hero__meta-tag">
              DESIGN / ENGINEERING / EXECUTION
            </p>
          </div>
          <div className="services-hero__divider" aria-hidden="true" />
        </div>

        <div ref={headlineScrollRef} className="services-hero__headline-scroll">
          <p className="services-hero__eyebrow">CONSIDERED CONSTRUCTION</p>
          <h1 id="services-hero-heading" className="services-hero__headline">
            <span className="services-hero__headline-mask">
              <span className="services-hero__headline-line">WE BUILD.</span>
            </span>
            <span className="services-hero__headline-mask">
              <span className="services-hero__headline-line services-hero__headline-accent">
                BEYOND.
              </span>
            </span>
          </h1>
        </div>

        <div className="services-hero__footer">
          <div className="services-hero__footer-main">
            <p className="services-hero__subtext">
              Where architectural ambition meets engineering discipline.
            </p>
            <div className="services-hero__caption">
              <span>FIG 01.01 / STRUCTURAL STUDY</span>
              <span>CONCEPTUAL STUDY</span>
            </div>
          </div>

          <details className="services-hero__credits">
            <summary className="services-hero__credits-summary">
              <span
                className="services-hero__credits-indicator"
                aria-hidden="true"
              />
              <span>Conceptual Photography Credits &amp; Licensing</span>
            </summary>
            <p className="services-hero__credits-body">
              <strong>FIG 01.01</strong> — Photo by TheNose (
              <a
                href="https://commons.wikimedia.org/wiki/File:Salk_Institute.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Wikimedia Commons
              </a>
              ),{' '}
              <a
                href="https://creativecommons.org/licenses/by-sa/2.0"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 2.0
              </a>
              . Cropped to 16:9 (1920×1080 desktop) and 3:4 (1080×1440 mobile)
              WebP, and tone-balanced (shared under CC BY-SA 2.0).
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
