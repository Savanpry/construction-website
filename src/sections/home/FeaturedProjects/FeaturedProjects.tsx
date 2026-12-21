import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import courtyardImage from '@/assets/images/project-courtyard.webp';
import industrialImage from '@/assets/images/project-industrial.webp';
import meridianImage from '@/assets/images/project-meridian.webp';
import { getLenis } from '@/components/common/SmoothScroll';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import './FeaturedProjects.css';

interface FeaturedProject {
  index: string;
  name: string;
  category: string;
  location: string;
  slug: string;
  image: string;
  alt: string;
}

// Illustrative prototype project concepts — replace with verified AAKAR Buildcon projects.
const PROJECTS: readonly FeaturedProject[] = [
  {
    index: '01',
    name: 'The Courtyard House',
    category: 'Residential',
    location: 'Ahmedabad, Gujarat',
    slug: 'the-courtyard-house',
    image: courtyardImage,
    alt: 'Contemporary concrete and timber residence opening onto an outdoor courtyard and reflection pool',
  },
  {
    index: '02',
    name: 'The Meridian',
    category: 'Commercial',
    location: 'Surat, Gujarat',
    slug: 'the-meridian',
    image: meridianImage,
    alt: 'Contemporary commercial building facade with dark masonry, light stone cladding, and warm interior glazing',
  },
  {
    index: '03',
    name: 'Industrial Framework',
    category: 'Industrial',
    location: 'Vadodara, Gujarat',
    slug: 'industrial-framework',
    image: industrialImage,
    alt: 'Engineered steel truss structure resting on monumental concrete piers in warm afternoon sunlight',
  },
];

const PINNED_DESKTOP_QUERY =
  '(min-width: 1025px) and (min-height: 680px) and (hover: hover) and (pointer: fine)';

export function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const revealTimelinesRef = useRef<(gsap.core.Timeline | null)[]>([]);
  const activeProjectIndexRef = useRef(0);

  // Warm project images as section approaches viewport without competing with Hero LCP
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    const loaders: HTMLImageElement[] = [];

    const warmImages = () => {
      PROJECTS.forEach((project) => {
        const img = new Image();
        img.src = project.image;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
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

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !stage || !viewport || !track) return;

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

          activeProjectIndexRef.current = 0;
          if (counterRef.current) {
            counterRef.current.textContent = `01 / 0${PROJECTS.length}`;
          }

          if (reduceMotion) {
            scrollTriggerRef.current = null;
            revealTimelinesRef.current = [];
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
                trigger: '.featured-projects__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.featured-projects__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.featured-projects__divider',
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
                trigger: '.featured-projects__headline',
                start: 'top 84%',
                once: true,
              },
            })
            .from('.featured-projects__headline-inner', {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.14,
              clearProps: 'transform',
            })
            .from(
              '.featured-projects__subtext',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.28,
            );

          const animateCardReveal = (
            card: HTMLElement,
            triggerConfig: ScrollTrigger.Vars,
          ) => {
            const mask = card.querySelector('.featured-projects__media-mask');
            const zoom = card.querySelector('.featured-projects__media-zoom');
            const title = card.querySelector('.featured-projects__title-inner');
            const meta = card.querySelectorAll(
              '.featured-projects__card-eyebrow, .featured-projects__card-location, .featured-projects__card-link',
            );

            return gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: triggerConfig,
              })
              .fromTo(
                mask,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1.05,
                  ease: MOTION.ease.reveal,
                  clearProps: 'clipPath',
                },
                0,
              )
              .fromTo(
                zoom,
                { scale: 1.08 },
                {
                  scale: 1,
                  duration: 1.2,
                  clearProps: 'transform',
                },
                0,
              )
              .from(
                title,
                {
                  yPercent: 105,
                  duration: 0.8,
                  clearProps: 'transform',
                },
                0.22,
              )
              .from(
                meta,
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.55,
                  stagger: 0.06,
                  clearProps: 'transform,opacity',
                },
                0.3,
              );
          };

          const getTravelDistance = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);

          if (isPinnedDesktop && getTravelDistance() > 0) {
            let cachedTravel = getTravelDistance();
            let cachedCardCenters: number[] = [];

            const measureCardGeometry = () => {
              cachedTravel = getTravelDistance();
              cachedCardCenters = cardRefs.current.map((cardEl) =>
                cardEl ? cardEl.offsetLeft + cardEl.offsetWidth * 0.5 : 0,
              );
            };

            measureCardGeometry();
            ScrollTrigger.addEventListener('refresh', measureCardGeometry);

            const setProgressScale = progressFillRef.current
              ? gsap.quickSetter(progressFillRef.current, 'scaleX')
              : null;

            const syncProgressWithTrack = () => {
              const currentX = Math.abs(
                Number(gsap.getProperty(track, 'x')) || 0,
              );
              const progress =
                cachedTravel > 0
                  ? Math.min(1, Math.max(0, currentX / cachedTravel))
                  : 0;

              setProgressScale?.(progress);

              const focalX = currentX + viewport.clientWidth * 0.42;
              let closestIdx = 0;
              let minDist = Infinity;

              cachedCardCenters.forEach((center, idx) => {
                const dist = Math.abs(center - focalX);
                if (dist < minDist) {
                  minDist = dist;
                  closestIdx = idx;
                }
              });

              if (progress >= 0.985) {
                closestIdx = PROJECTS.length - 1;
              } else if (progress <= 0.015) {
                closestIdx = 0;
              }

              if (
                closestIdx !== activeProjectIndexRef.current &&
                counterRef.current
              ) {
                activeProjectIndexRef.current = closestIdx;
                counterRef.current.textContent = `0${closestIdx + 1} / 0${PROJECTS.length}`;
              }
            };

            const trackTween = gsap.to(track, {
              x: () => -getTravelDistance(),
              ease: 'none',
              onUpdate: syncProgressWithTrack,
              scrollTrigger: {
                trigger: stage,
                pin: true,
                start: 'top top',
                end: () => `+=${getTravelDistance()}`,
                scrub: 0.75,
                invalidateOnRefresh: true,
                anticipatePin: 1,
              },
            });

            scrollTriggerRef.current = trackTween.scrollTrigger ?? null;

            gsap.from('.featured-projects__stage-footer', {
              y: 14,
              opacity: 0,
              duration: 0.6,
              ease: MOTION.ease.architectural,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: stage,
                start: 'top 76%',
                once: true,
              },
            });

            revealTimelinesRef.current = cardRefs.current.map((cardEl, idx) => {
              if (!cardEl) return null;

              const revealTl =
                idx === 0
                  ? animateCardReveal(cardEl, {
                      trigger: stage,
                      start: 'top 78%',
                      once: true,
                    })
                  : animateCardReveal(cardEl, {
                      trigger: cardEl,
                      containerAnimation: trackTween,
                      start: idx === 1 ? 'left 96%' : 'left 92%',
                      once: true,
                    });

              const parallax = cardEl.querySelector(
                '.featured-projects__media-parallax',
              );
              if (parallax) {
                gsap.fromTo(
                  parallax,
                  { xPercent: -3.5 },
                  {
                    xPercent: 3.5,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: cardEl,
                      containerAnimation: trackTween,
                      start: 'left right',
                      end: 'right left',
                      scrub: true,
                    },
                  },
                );
              }

              return revealTl;
            });

            return () => {
              ScrollTrigger.removeEventListener('refresh', measureCardGeometry);
              scrollTriggerRef.current = null;
              revealTimelinesRef.current = [];
            };
          }

          scrollTriggerRef.current = null;

          revealTimelinesRef.current = cardRefs.current.map((cardEl) => {
            if (!cardEl) return null;
            return animateCardReveal(cardEl, {
              trigger: cardEl,
              start: 'top 84%',
              once: true,
            });
          });

          gsap.from('.featured-projects__stage-footer', {
            y: 14,
            opacity: 0,
            duration: 0.6,
            ease: MOTION.ease.architectural,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.featured-projects__stage-footer',
              start: 'top 88%',
              once: true,
            },
          });

          return () => {
            scrollTriggerRef.current = null;
            revealTimelinesRef.current = [];
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Bring offscreen pinned project card into view on keyboard focus
  const handleProjectFocus = (index: number) => {
    const revealTl = revealTimelinesRef.current[index];
    if (revealTl && revealTl.progress() < 1) {
      revealTl.progress(1);
    }

    const st = scrollTriggerRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    const card = cardRefs.current[index];
    if (!st || !track || !viewport || !card) return;

    const rect = card.getBoundingClientRect();
    if (rect.left >= 0 && rect.right <= window.innerWidth) return;

    const maxTravel = Math.max(1, track.scrollWidth - viewport.clientWidth);
    const targetX = Math.min(card.offsetLeft, maxTravel);
    const progress = targetX / maxTravel;
    const targetScroll = st.start + progress * (st.end - st.start);

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetScroll, { immediate: true });
    } else {
      window.scrollTo({ top: targetScroll, behavior: 'auto' });
    }
    ScrollTrigger.update();
  };

  return (
    <section
      ref={sectionRef}
      className="featured-projects"
      aria-labelledby="featured-projects-heading"
    >
      <div className="container">
        <div className="featured-projects__header">
          <div className="featured-projects__meta">
            <p className="featured-projects__meta-item featured-projects__meta-label">
              <span className="featured-projects__marker" aria-hidden="true" />
              <span>04 / SELECTED WORK</span>
            </p>
            <p className="featured-projects__meta-item featured-projects__meta-tag">
              BUILT TO ENDURE
            </p>
          </div>
          <div className="featured-projects__divider" aria-hidden="true" />
        </div>

        <div className="featured-projects__intro">
          <h2 id="featured-projects-heading" className="featured-projects__headline">
            <span className="featured-projects__headline-mask">
              <span className="featured-projects__headline-inner">
                Our work speaks.
              </span>
            </span>
            <span className="featured-projects__headline-mask">
              <span className="featured-projects__headline-inner featured-projects__headline-accent">
                Beyond words.
              </span>
            </span>
          </h2>
          <p className="featured-projects__subtext">
            A selection of spaces shaped by precision, purpose and architectural
            ambition.
          </p>
        </div>
      </div>

      <div ref={stageRef} className="featured-projects__stage">
        <div ref={viewportRef} className="featured-projects__viewport">
          <div ref={trackRef} className="featured-projects__track">
            {PROJECTS.map((project, idx) => (
              <article
                key={project.slug}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="featured-projects__card"
              >
                <figure className="featured-projects__figure">
                  <div className="featured-projects__media-mask">
                    <div className="featured-projects__media-parallax">
                      <div className="featured-projects__media-zoom">
                        <img
                          src={project.image}
                          alt={project.alt}
                          width={1600}
                          height={1000}
                          loading="lazy"
                          decoding="async"
                          className="featured-projects__image"
                        />
                      </div>
                    </div>
                  </div>
                </figure>

                <div className="featured-projects__card-body">
                  <div className="featured-projects__card-top">
                    <p className="featured-projects__card-eyebrow">
                      <span className="featured-projects__card-index">
                        {project.index}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>{project.category}</span>
                    </p>
                    <p className="featured-projects__card-location">
                      {project.location}
                    </p>
                  </div>

                  <div className="featured-projects__card-bottom">
                    <h3 className="featured-projects__title">
                      <span className="featured-projects__title-mask">
                        <span className="featured-projects__title-inner">
                          {project.name}
                        </span>
                      </span>
                    </h3>

                    <Link
                      to={`/projects/${project.slug}`}
                      aria-label={`View ${project.name} project`}
                      className="featured-projects__card-link"
                      onFocus={() => handleProjectFocus(idx)}
                    >
                      <span>View Project</span>
                      <svg
                        className="featured-projects__arrow"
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
              </article>
            ))}
          </div>
        </div>

        <div className="container featured-projects__stage-footer">
          <div className="featured-projects__progress">
            <span ref={counterRef} className="featured-projects__counter">
              01 / 0{PROJECTS.length}
            </span>
            <span className="featured-projects__progress-track" aria-hidden="true">
              <span
                ref={progressFillRef}
                className="featured-projects__progress-fill"
              />
            </span>
          </div>

          <div className="featured-projects__footer-actions">
            <p className="featured-projects__note">
              Illustrative project concepts — verified portfolio pending.
            </p>
            <Link to="/projects" className="featured-projects__all-cta">
              <span>VIEW ALL PROJECTS</span>
              <svg
                className="featured-projects__arrow"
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
    </section>
  );
}
