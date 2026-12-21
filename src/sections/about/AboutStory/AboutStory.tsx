import { useEffect, useRef } from 'react';
import aboutStoryArchitecture from '@/assets/images/about-story-architecture.webp';
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import './AboutStory.css';

interface StoryChapter {
  index: string;
  text: string;
}

// Proposed prototype brand-story copy — confirm final narrative with business.
const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    index: '01',
    text: 'Construction is more than the act of building. It is the responsibility of transforming an idea into something that serves people, responds to its surroundings, and endures over time.',
  },
  {
    index: '02',
    text: 'At AAKAR Buildcon, we believe architectural vision and engineering discipline belong together. From the earliest planning decisions to the smallest construction details, our approach is guided by clarity, craftsmanship, and purpose.',
  },
  {
    index: '03',
    text: 'We approach every structure as an opportunity to create lasting value — through thoughtful decisions, responsible execution, and respect for the people who will experience the spaces we build.',
  },
];

const STICKY_ELIGIBLE_QUERY =
  '(min-width: 961px) and (hover: hover) and (pointer: fine)';

export function AboutStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const chaptersColRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const completedRef = useRef({
    header: false,
    headline: false,
    media: false,
    closing: false,
    chapters: [false, false, false],
  });

  // Evaluate whether the full sticky figure fits the viewport and has meaningful travel
  useEffect(() => {
    let resizeTimer: number | undefined;

    const evaluateStickyFit = () => {
      const section = sectionRef.current;
      const figure = figureRef.current;
      const chaptersCol = chaptersColRef.current;
      if (!section || !figure || !chaptersCol) return;

      const eligible =
        window.matchMedia(STICKY_ELIGIBLE_QUERY).matches &&
        !prefersReducedMotion();

      if (!eligible) {
        section.dataset.sticky = 'false';
        return;
      }

      const headerHeight =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            '--header-height',
          ),
        ) || 88;
      const stickyOffset = Math.min(40, Math.max(24, window.innerHeight * 0.03));
      const bottomClearance = 24;

      const figureFits =
        headerHeight + stickyOffset + figure.offsetHeight + bottomClearance <=
        window.innerHeight;
      const hasMeaningfulTravel =
        chaptersCol.offsetHeight - figure.offsetHeight >= 80;

      section.dataset.sticky =
        figureFits && hasMeaningfulTravel ? 'true' : 'false';
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(evaluateStickyFit, 150);
    };

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    evaluateStickyFit();

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    reducedMq.addEventListener('change', evaluateStickyFit);
    document.fonts?.ready.then(evaluateStickyFit).catch(() => {});

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      reducedMq.removeEventListener('change', evaluateStickyFit);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 961px)',
          isTabletOrMobile: '(max-width: 960.98px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          if (reduceMotion) {
            completedRef.current = {
              header: true,
              headline: true,
              media: true,
              closing: true,
              chapters: [true, true, true],
            };
            gsap.set('.about-story__headline-accent', {
              '--reveal-progress': '100%',
            });
            return;
          }

          let cancelPendingImage: (() => void) | null = null;

          // Metadata & divider reveal
          if (!completedRef.current.header) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  completedRef.current.header = true;
                },
                scrollTrigger: {
                  trigger: '.about-story__header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-story__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-story__divider',
                {
                  scaleX: 0,
                  duration: 0.95,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // Eyebrow & masked headline reveal
          if (!completedRef.current.headline) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  completedRef.current.headline = true;
                },
                scrollTrigger: {
                  trigger: '.about-story__intro-block',
                  start: 'top 84%',
                  once: true,
                },
              })
              .from('.about-story__eyebrow', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-story__headline-inner',
                {
                  yPercent: 105,
                  duration: 0.85,
                  stagger: 0.13,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // Scroll-linked bronze reveal on final headline phrase
          gsap.to('.about-story__headline-accent', {
            '--reveal-progress': '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-story__headline',
              start: 'top 78%',
              end: 'bottom 42%',
              scrub: 0.7,
            },
          });

          // Image clip-path reveal gated on actual image readiness (or safe fallback on error)
          if (!completedRef.current.media) {
            const mediaTl = gsap
              .timeline({
                paused: true,
                onStart: () => {
                  completedRef.current.media = true;
                },
              })
              .fromTo(
                '.about-story__media-mask',
                { clipPath: 'inset(100% 0% 0% 0%)' },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1.2,
                  ease: MOTION.ease.reveal,
                  clearProps: 'clipPath',
                },
                0,
              )
              .fromTo(
                '.about-story__image',
                { scale: 1.06 },
                {
                  scale: 1,
                  duration: 1.35,
                  ease: MOTION.ease.architectural,
                  clearProps: 'transform',
                },
                0,
              )
              .from(
                '.about-story__caption',
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.55,
                  ease: MOTION.ease.architectural,
                  clearProps: 'transform,opacity',
                },
                0.45,
              );

            const triggerImageReveal = () => {
              const img = imageRef.current;
              if (!img) {
                mediaTl.play();
                return;
              }

              const revealReady = () => {
                if (typeof img.decode === 'function') {
                  img.decode().catch(() => {}).finally(() => mediaTl.play());
                } else {
                  mediaTl.play();
                }
              };

              if (img.complete) {
                if (img.naturalWidth > 0) {
                  revealReady();
                } else {
                  // Image failed to load: open mask immediately so alt text remains accessible
                  completedRef.current.media = true;
                  gsap.set('.about-story__media-mask', { clearProps: 'clipPath' });
                  gsap.set('.about-story__image', { clearProps: 'transform' });
                }
                return;
              }

              const handleLoad = () => {
                cleanup();
                revealReady();
              };

              const handleError = () => {
                cleanup();
                completedRef.current.media = true;
                gsap.set('.about-story__media-mask', { clearProps: 'clipPath' });
                gsap.set('.about-story__image', { clearProps: 'transform' });
              };

              const cleanup = () => {
                img.removeEventListener('load', handleLoad);
                img.removeEventListener('error', handleError);
              };

              cancelPendingImage = cleanup;
              img.addEventListener('load', handleLoad);
              img.addEventListener('error', handleError);
            };

            gsap.timeline({
              scrollTrigger: {
                trigger: '.about-story__media-mask',
                start: 'top 84%',
                once: true,
                onEnter: triggerImageReveal,
              },
            });
          }

          // Independent narrative chapter reveals
          const chapterEls = gsap.utils.toArray<HTMLElement>(
            '.about-story__chapter',
            section,
          );
          chapterEls.forEach((chapterEl, idx) => {
            if (completedRef.current.chapters[idx]) return;
            const rule = chapterEl.querySelector('.about-story__chapter-rule');
            const body = chapterEl.querySelector('.about-story__chapter-body');

            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  completedRef.current.chapters[idx] = true;
                },
                scrollTrigger: {
                  trigger: chapterEl,
                  start: 'top 86%',
                  once: true,
                },
              })
              .from(rule, {
                scaleX: 0,
                duration: 0.85,
                clearProps: 'transform',
              })
              .from(
                body,
                {
                  y: 16,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.12,
              );
          });

          // Closing statement reveal
          if (!completedRef.current.closing) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  completedRef.current.closing = true;
                },
                scrollTrigger: {
                  trigger: '.about-story__closing',
                  start: 'top 88%',
                  once: true,
                },
              })
              .from('.about-story__closing-rule', {
                scaleX: 0,
                duration: 0.85,
                clearProps: 'transform',
              })
              .from(
                '.about-story__closing-text',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.6,
                  clearProps: 'transform,opacity',
                },
                0.14,
              );
          }

          return () => {
            cancelPendingImage?.();
            cancelPendingImage = null;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-story"
      data-sticky="false"
      aria-labelledby="about-story-heading"
    >
      <div className="container">
        <div className="about-story__header">
          <div className="about-story__meta">
            <p className="about-story__meta-item about-story__meta-label">
              <span className="about-story__marker" aria-hidden="true" />
              <span>02 / OUR STORY</span>
            </p>
            <p className="about-story__meta-item about-story__meta-tag">
              ROOTED IN PURPOSE
            </p>
          </div>
          <div className="about-story__divider" aria-hidden="true" />
        </div>

        <div className="about-story__grid">
          <div className="about-story__intro-block">
            <p className="about-story__eyebrow">THE AAKAR STORY</p>
            <h2 id="about-story-heading" className="about-story__headline">
              <span className="about-story__headline-mask">
                <span className="about-story__headline-inner">
                  Every structure
                </span>
              </span>
              <span className="about-story__headline-mask">
                <span className="about-story__headline-inner">begins with</span>
              </span>
              <span className="about-story__headline-mask">
                <span className="about-story__headline-inner">
                  <span className="about-story__headline-accent">a belief.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="about-story__visual-col">
            <div className="about-story__sticky">
              <figure ref={figureRef} className="about-story__figure">
                <div className="about-story__media-mask">
                  <img
                    ref={imageRef}
                    src={aboutStoryArchitecture}
                    alt="Exposed raw concrete architectural steps illuminated by sharp geometric natural sunlight"
                    width={1200}
                    height={1500}
                    loading="lazy"
                    decoding="async"
                    className="about-story__image"
                  />
                </div>
                <figcaption className="about-story__caption">
                  <span>02 — THE FOUNDATION</span>
                  <span className="about-story__caption-secondary">
                    MATERIAL / INTENT / CRAFT
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          <div ref={chaptersColRef} className="about-story__chapters-col">
            <div className="about-story__chapters">
              {STORY_CHAPTERS.map((chapter) => (
                <div key={chapter.index} className="about-story__chapter">
                  <div className="about-story__chapter-rule" aria-hidden="true" />
                  <div className="about-story__chapter-body">
                    <span
                      className="about-story__chapter-index"
                      aria-hidden="true"
                    >
                      {chapter.index}
                    </span>
                    <p className="about-story__chapter-text">{chapter.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="about-story__closing">
              <div className="about-story__closing-rule" aria-hidden="true" />
              <p className="about-story__closing-text">
                Purpose. Precision. Progress.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
