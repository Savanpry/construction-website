import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import commercialImage from '@/assets/images/service-commercial.webp';
import industrialImage from '@/assets/images/service-industrial.webp';
import residentialImage from '@/assets/images/service-residential.webp';
import turnkeyImage from '@/assets/images/service-turnkey.webp';
import {
  gsap,
  MOTION,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '@/utils/gsap';
import './ServicesPreview.css';

interface ServiceCategory {
  index: string;
  title: string;
  description: string;
  slug: string;
  image: string;
  alt: string;
}

// Proposed service categories for prototype — confirm with business before launch.
const SERVICES: readonly ServiceCategory[] = [
  {
    index: '01',
    title: 'Residential Construction',
    description:
      'Thoughtfully built homes and residential developments that balance functionality, craftsmanship, and lasting value.',
    slug: 'residential-construction',
    image: residentialImage,
    alt: 'Contemporary architectural residence with cantilevered timber and concrete volumes at dusk',
  },
  {
    index: '02',
    title: 'Commercial Construction',
    description:
      'Purpose-built commercial environments designed around business needs, efficiency, and architectural excellence.',
    slug: 'commercial-construction',
    image: commercialImage,
    alt: 'Modern commercial high-rise facade and warm bronze-lit geometric pavilion',
  },
  {
    index: '03',
    title: 'Industrial Construction',
    description:
      'Engineered industrial facilities that prioritize structural integrity, operational efficiency, and practical performance.',
    slug: 'industrial-construction',
    image: industrialImage,
    alt: 'Monumental riveted structural steel cross-bracing geometry',
  },
  {
    index: '04',
    title: 'Turnkey Solutions',
    description:
      'A coordinated construction approach covering planning, execution, and final project handover.',
    slug: 'turnkey-solutions',
    image: turnkeyImage,
    alt: 'Multi-story concrete structural framework under construction with tower crane',
  },
];

const DESKTOP_QUERY = '(min-width: 961px)';

export function ServicesPreview() {
  const [activeIndex, setActiveIndex] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const backImgRef = useRef<HTMLImageElement>(null);
  const frontImgRef = useRef<HTMLImageElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeIndexRef = useRef(0);
  const prevIndexRef = useRef(0);
  const committedServiceRef = useRef<ServiceCategory>(SERVICES[0]);
  const loadedImagesRef = useRef<Set<string>>(new Set([SERVICES[0].image]));
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const cancelImageLoadRef = useRef<(() => void) | null>(null);
  const hasMountedRef = useRef(false);

  activeIndexRef.current = activeIndex;

  // Warm remaining local WebP service images after idle without competing with Hero LCP
  useEffect(() => {
    let cancelled = false;
    const loaders: HTMLImageElement[] = [];

    const preloadImages = () => {
      SERVICES.slice(1).forEach((service) => {
        if (loadedImagesRef.current.has(service.image)) return;
        const img = new Image();
        img.onload = () => {
          if (!cancelled && img.naturalWidth > 0) {
            loadedImagesRef.current.add(service.image);
          }
        };
        img.src = service.image;
        loaders.push(img);
      });
    };

    const cleanupLoaders = () => {
      cancelled = true;
      loaders.forEach((img) => {
        img.onload = null;
      });
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preloadImages);
      return () => {
        window.cancelIdleCallback(id);
        cleanupLoaders();
      };
    }

    const timer = globalThis.setTimeout(preloadImages, 800);
    return () => {
      globalThis.clearTimeout(timer);
      cleanupLoaders();
    };
  }, []);

  // ScrollTrigger entrance animations & desktop image parallax
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: DESKTOP_QUERY,
          isTabletOrMobile: '(max-width: 960.98px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.services-preview__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.services-preview__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.services-preview__divider',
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
                trigger: '.services-preview__headline',
                start: 'top 84%',
                once: true,
              },
            })
            .from('.services-preview__headline-inner', {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.12,
              clearProps: 'transform',
            })
            .from(
              '.services-preview__subtext',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.25,
            );

          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.services-preview__list',
                start: 'top 82%',
                once: true,
              },
            })
            .from('.services-preview__row-rule', {
              scaleX: 0,
              duration: 0.85,
              stagger: 0.08,
              clearProps: 'transform',
            })
            .from(
              '.services-preview__row-trigger',
              {
                y: 18,
                opacity: 0,
                duration: 0.65,
                stagger: 0.09,
                clearProps: 'transform,opacity',
              },
              0.12,
            )
            .from(
              '.services-preview__all-cta',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.42,
            );

          if (isDesktop) {
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: '.services-preview__visual',
                  start: 'top 82%',
                  once: true,
                },
              })
              .fromTo(
                '.services-preview__panel-reveal',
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
                '.services-preview__caption',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.55,
                  ease: MOTION.ease.architectural,
                  clearProps: 'transform,opacity',
                },
                0.5,
              );

            gsap.to('.services-preview__panel-parallax', {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: '.services-preview__visual',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  // Sync shared desktop image panel on mobile->desktop resize or reduced-motion toggle
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncStaticVisualState = () => {
      transitionTlRef.current?.kill();
      transitionTlRef.current = null;
      cancelImageLoadRef.current?.();
      cancelImageLoadRef.current = null;

      const current = SERVICES[activeIndexRef.current];
      const backImg = backImgRef.current;
      const frontImg = frontImgRef.current;

      if (backImg && frontImg) {
        backImg.src = current.image;
        frontImg.src = current.image;
        frontImg.alt = current.alt;
        gsap.set(frontImg, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
        });
        gsap.set(backImg, { scale: 1 });
        committedServiceRef.current = current;
      }

      panelRefs.current.forEach((panelEl, idx) => {
        if (!panelEl) return;
        const isActive = idx === activeIndexRef.current;
        gsap.killTweensOf(panelEl);
        gsap.set(panelEl, {
          height: isActive ? 'auto' : 0,
          opacity: isActive ? 1 : 0,
          visibility: isActive ? 'visible' : 'hidden',
        });
      });
    };

    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        syncStaticVisualState();
      }
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        syncStaticVisualState();
      }
    };

    desktopMq.addEventListener('change', handleDesktopChange);
    reducedMq.addEventListener('change', handleReducedMotionChange);

    return () => {
      desktopMq.removeEventListener('change', handleDesktopChange);
      reducedMq.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  // Scoped interaction animations for accordion panels and directional image swaps
  const { contextSafe } = useGSAP(
    () => {
      return () => {
        transitionTlRef.current?.kill();
        transitionTlRef.current = null;
        cancelImageLoadRef.current?.();
        cancelImageLoadRef.current = null;
        panelRefs.current.forEach((panelEl) => {
          if (!panelEl) return;
          gsap.killTweensOf(panelEl);
          gsap.killTweensOf(
            panelEl.querySelectorAll(
              '.services-preview__description, .services-preview__explore',
            ),
          );
        });
      };
    },
    { scope: sectionRef },
  );

  const runPanelTransitions = contextSafe((nextIndex: number, instant: boolean) => {
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    const reduced = prefersReducedMotion();

    panelRefs.current.forEach((panelEl, idx) => {
      if (!panelEl) return;
      const isActive = idx === nextIndex;
      const innerTargets = panelEl.querySelectorAll(
        '.services-preview__description, .services-preview__explore',
      );

      gsap.killTweensOf(panelEl);
      gsap.killTweensOf(innerTargets);

      if (instant || reduced) {
        gsap.set(panelEl, {
          height: isActive ? 'auto' : 0,
          opacity: isActive ? 1 : 0,
          visibility: isActive ? 'visible' : 'hidden',
        });
        gsap.set(innerTargets, { y: 0, opacity: 1 });
        return;
      }

      if (isActive) {
        gsap.set(panelEl, { visibility: 'visible' });
        gsap.to(panelEl, {
          height: 'auto',
          opacity: 1,
          duration: 0.48,
          ease: MOTION.ease.architectural,
          onComplete: () => {
            if (!isDesktop) ScrollTrigger.refresh();
          },
        });
        gsap.fromTo(
          innerTargets,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.06,
            delay: 0.08,
            ease: MOTION.ease.architectural,
            clearProps: 'transform,opacity',
          },
        );
      } else {
        gsap.to(panelEl, {
          height: 0,
          opacity: 0,
          duration: 0.36,
          ease: MOTION.ease.architectural,
          onComplete: () => {
            gsap.set(panelEl, { visibility: 'hidden' });
          },
        });
      }
    });
  });

  const runImageSwap = contextSafe((nextIndex: number, prevIndex: number) => {
    const nextService = SERVICES[nextIndex];
    const backImg = backImgRef.current;
    const frontImg = frontImgRef.current;
    if (!backImg || !frontImg) return;

    cancelImageLoadRef.current?.();
    cancelImageLoadRef.current = null;

    if (committedServiceRef.current.image === nextService.image && !transitionTlRef.current?.isActive()) {
      return;
    }

    const reduced = prefersReducedMotion();

    const startTransition = () => {
      if (activeIndexRef.current !== nextIndex) return;

      transitionTlRef.current?.kill();
      transitionTlRef.current = null;

      if (reduced) {
        backImg.src = nextService.image;
        frontImg.src = nextService.image;
        frontImg.alt = nextService.alt;
        gsap.set(frontImg, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
        });
        gsap.set(backImg, { scale: 1 });
        committedServiceRef.current = nextService;
        return;
      }

      const isMovingDown = nextIndex >= prevIndex;
      backImg.src = committedServiceRef.current.image;
      frontImg.src = nextService.image;
      frontImg.alt = nextService.alt;

      const tl = gsap.timeline({
        onComplete: () => {
          committedServiceRef.current = nextService;
          backImg.src = nextService.image;
          gsap.set(backImg, { scale: 1 });
          transitionTlRef.current = null;
        },
      });

      tl.fromTo(
        frontImg,
        {
          clipPath: isMovingDown
            ? 'inset(100% 0% 0% 0%)'
            : 'inset(0% 0% 100% 0%)',
          scale: 1.08,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 0.78,
          ease: 'power3.inOut',
        },
        0,
      ).fromTo(
        backImg,
        { scale: 1 },
        {
          scale: 1.03,
          duration: 0.78,
          ease: 'power3.inOut',
        },
        0,
      );

      transitionTlRef.current = tl;
    };

    if (loadedImagesRef.current.has(nextService.image)) {
      startTransition();
      return;
    }

    let aborted = false;
    const loader = new Image();

    const cleanup = () => {
      aborted = true;
      loader.onload = null;
      loader.onerror = null;
    };

    loader.onload = () => {
      if (aborted || loader.naturalWidth === 0) return;
      loadedImagesRef.current.add(nextService.image);
      startTransition();
    };

    loader.onerror = () => {
      cleanup();
    };

    cancelImageLoadRef.current = cleanup;
    loader.src = nextService.image;

    if (loader.complete && loader.naturalWidth > 0) {
      cleanup();
      loadedImagesRef.current.add(nextService.image);
      startTransition();
    }
  });

  useEffect(() => {
    const isFirstMount = !hasMountedRef.current;
    hasMountedRef.current = true;

    runPanelTransitions(activeIndex, isFirstMount);

    if (isFirstMount) {
      prevIndexRef.current = activeIndex;
      return;
    }

    const prevIndex = prevIndexRef.current;
    prevIndexRef.current = activeIndex;

    if (window.matchMedia(DESKTOP_QUERY).matches) {
      runImageSwap(activeIndex, prevIndex);
    }
  }, [activeIndex, runImageSwap, runPanelTransitions]);

  const handlePointerPreview = (index: number) => {
    if (
      window.matchMedia(`${DESKTOP_QUERY} and (hover: hover) and (pointer: fine)`)
        .matches
    ) {
      setActiveIndex(index);
    }
  };

  const handleKeyboardFocus = (index: number) => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      setActiveIndex(index);
    }
  };

  const activeService = SERVICES[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="services-preview"
      aria-labelledby="services-preview-heading"
    >
      <div className="container">
        <div className="services-preview__header">
          <div className="services-preview__meta">
            <p className="services-preview__meta-item services-preview__meta-label">
              <span className="services-preview__marker" aria-hidden="true" />
              <span>03 / WHAT WE DO</span>
            </p>
            <p className="services-preview__meta-item services-preview__meta-tag">
              OUR EXPERTISE
            </p>
          </div>
          <div className="services-preview__divider" aria-hidden="true" />
        </div>

        <div className="services-preview__intro">
          <h2 id="services-preview-heading" className="services-preview__headline">
            <span className="services-preview__headline-mask">
              <span className="services-preview__headline-inner">
                Expertise that builds
              </span>
            </span>
            <span className="services-preview__headline-mask">
              <span className="services-preview__headline-inner">
                the{' '}
                <span className="services-preview__headline-accent">
                  extraordinary.
                </span>
              </span>
            </span>
          </h2>
          <p className="services-preview__subtext">
            From foundations to finishing details, we bring precision and
            purpose to every stage of construction.
          </p>
        </div>

        <div className="services-preview__grid">
          <div className="services-preview__list">
            {SERVICES.map((service, index) => {
              const isActive = index === activeIndex;
              const panelId = `service-panel-${service.slug}`;

              return (
                <div
                  key={service.slug}
                  className={`services-preview__row${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => handlePointerPreview(index)}
                >
                  <div className="services-preview__row-rule" aria-hidden="true" />

                  <button
                    type="button"
                    className="services-preview__row-trigger"
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    onFocus={() => handleKeyboardFocus(index)}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="services-preview__row-index">
                      {service.index}
                    </span>
                    <span className="services-preview__row-title">
                      {service.title}
                    </span>
                    <svg
                      className="services-preview__row-arrow"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="square"
                      />
                    </svg>
                  </button>

                  <div
                    id={panelId}
                    ref={(el) => {
                      panelRefs.current[index] = el;
                    }}
                    className="services-preview__row-panel"
                    aria-hidden={!isActive}
                  >
                    <div className="services-preview__row-panel-inner">
                      <p className="services-preview__description">
                        {service.description}
                      </p>

                      <div className="services-preview__mobile-media">
                        <img
                          src={service.image}
                          alt={service.alt}
                          width={1200}
                          height={1500}
                          loading="lazy"
                          decoding="async"
                          className="services-preview__mobile-image"
                        />
                      </div>

                      <Link
                        to={`/services/${service.slug}`}
                        tabIndex={isActive ? 0 : -1}
                        className="services-preview__explore"
                      >
                        <span>Explore Service</span>
                        <svg
                          className="services-preview__explore-arrow"
                          viewBox="0 0 14 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <path
                            d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                            stroke="currentColor"
                            strokeWidth="1.35"
                            strokeLinecap="square"
                          />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="services-preview__row-rule" aria-hidden="true" />

            <Link to="/services" className="services-preview__all-cta">
              <span>VIEW ALL SERVICES</span>
              <svg
                className="services-preview__all-cta-arrow"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2.5 11.5L11.5 2.5M11.5 2.5H4.5M11.5 2.5V9.5"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="square"
                />
              </svg>
            </Link>
          </div>

          <figure className="services-preview__visual">
            <div className="services-preview__panel-reveal">
              <div className="services-preview__panel-parallax">
                <div className="services-preview__image-frame">
                  <img
                    ref={backImgRef}
                    src={SERVICES[0].image}
                    alt=""
                    width={1200}
                    height={1500}
                    loading="lazy"
                    decoding="async"
                    className="services-preview__image services-preview__image--back"
                    aria-hidden="true"
                  />
                  <img
                    ref={frontImgRef}
                    src={SERVICES[0].image}
                    alt={SERVICES[0].alt}
                    width={1200}
                    height={1500}
                    loading="lazy"
                    decoding="async"
                    className="services-preview__image services-preview__image--front"
                  />
                </div>
              </div>
            </div>
            <figcaption className="services-preview__caption">
              <span>{activeService.index} / 04</span>
              <span className="services-preview__caption-tag">
                BUILT WITH PURPOSE
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
