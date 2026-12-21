import { useEffect, useRef, useState } from 'react';
import projectsHeroImg from '@/assets/images/projects-hero.webp';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import './ProjectsHero.css';

/*
 * Proposed prototype content pending business-owner approval.
 * Conceptual architectural photography does not represent an actual completed AAKAR BUILDCON project.
 */

type EntranceState = 'idle' | 'running' | 'completed';

export function ProjectsHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerDepthRef = useRef<HTMLDivElement>(null);
  const entranceStateRef = useRef<EntranceState>('idle');
  const resizePendingRef = useRef(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (entranceStateRef.current === 'running') {
        resizePendingRef.current = true;
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const metaItems = section.querySelectorAll('.projects-hero__meta-item');
      const hRules = section.querySelectorAll('.projects-hero__rule--h');
      const vRules = section.querySelectorAll('.projects-hero__rule--v');
      const cornerMarks = section.querySelectorAll('.projects-hero__corner-mark');
      const bgLines = section.querySelectorAll('.projects-hero__bg-line-inner');
      const aperture = section.querySelector('.projects-hero__aperture');
      const imageSettle = section.querySelector('.projects-hero__image-settle');
      const fgLines = section.querySelectorAll('.projects-hero__fg-line-inner');
      const detailItems = section.querySelectorAll('.projects-hero__detail-reveal');
      const scrollFrame = section.querySelector('.projects-hero__scroll-frame');
      const containerEl = section.querySelector('.projects-hero__container');
      const bgTypoWrap = section.querySelector('.projects-hero__bg-typo');
      const fgTypoWrap = section.querySelector('.projects-hero__fg-typo');
      const annotations = section.querySelectorAll('.projects-hero__annotation');

      const applyCompletedEntranceState = () => {
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(hRules, { scaleX: 1, opacity: 1, clearProps: 'transform,opacity' });
        gsap.set(vRules, { scaleY: 1, opacity: 1, clearProps: 'transform,opacity' });
        gsap.set(cornerMarks, { scale: 1, opacity: 1, clearProps: 'transform,opacity' });
        gsap.set(bgLines, { yPercent: 0, clearProps: 'transform' });
        if (aperture) {
          gsap.set(aperture, { clipPath: 'inset(0% 0% 0% 0%)' });
        }
        if (imageSettle) {
          gsap.set(imageSettle, { scale: 1, clearProps: 'transform' });
        }
        gsap.set(fgLines, { yPercent: 0, clearProps: 'transform' });
        gsap.set(detailItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        entranceStateRef.current = 'completed';
        resizePendingRef.current = false;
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
            applyCompletedEntranceState();
            if (scrollFrame) gsap.set(scrollFrame, { clearProps: 'transform' });
            if (bgTypoWrap) gsap.set(bgTypoWrap, { clearProps: 'transform' });
            if (fgTypoWrap) gsap.set(fgTypoWrap, { clearProps: 'transform' });
            gsap.set(annotations, { clearProps: 'opacity' });
            return;
          }

          if (entranceStateRef.current === 'completed') {
            applyCompletedEntranceState();
          } else {
            entranceStateRef.current = 'running';
            resizePendingRef.current = false;

            gsap.set(metaItems, { opacity: 0, y: 12 });
            gsap.set(hRules, { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(vRules, { scaleY: 0, transformOrigin: 'top center' });
            gsap.set(cornerMarks, { scale: 0, opacity: 0 });
            gsap.set(bgLines, { yPercent: 105 });
            if (aperture) {
              gsap.set(aperture, { clipPath: 'inset(38% 42% 38% 42%)' });
            }
            if (imageSettle) {
              gsap.set(imageSettle, { scale: 1.12 });
            }
            gsap.set(fgLines, { yPercent: 105 });
            gsap.set(detailItems, { opacity: 0, y: 14 });

            const master = gsap.timeline({
              onComplete: () => {
                applyCompletedEntranceState();
              },
            });

            // Sequence A — Architectural Registration (0.00s – 0.78s)
            master
              .to(
                hRules,
                {
                  scaleX: 1,
                  duration: 0.68,
                  stagger: 0.08,
                  ease: MOTION.ease.architectural,
                },
                0
              )
              .to(
                vRules,
                {
                  scaleY: 1,
                  duration: 0.72,
                  stagger: 0.08,
                  ease: MOTION.ease.architectural,
                },
                0.06
              )
              .to(
                cornerMarks,
                {
                  scale: 1,
                  opacity: 1,
                  duration: 0.55,
                  stagger: 0.06,
                  ease: MOTION.ease.architectural,
                },
                0.14
              )
              .to(
                metaItems,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.62,
                  stagger: 0.08,
                  ease: MOTION.ease.architectural,
                },
                0.08
              );

            // Sequence B — Monumental Background Typography: BUILT FORM (0.14s – 1.22s)
            master.to(
              bgLines,
              {
                yPercent: 0,
                duration: 0.96,
                stagger: 0.12,
                ease: 'power4.out',
              },
              0.14
            );

            // Sequence C — Central Photograph Expansion & Scale Settlement (0.36s – 1.96s)
            if (aperture) {
              master.to(
                aperture,
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: 1.4,
                  ease: 'power3.inOut',
                },
                0.36
              );
            }

            if (imageSettle) {
              master.to(
                imageSettle,
                {
                  scale: 1,
                  duration: 1.6,
                  ease: MOTION.ease.architectural,
                },
                0.36
              );
            }

            // Sequence D — Foreground Typography: WITH / PURPOSE. (0.96s – 2.02s)
            master.to(
              fgLines,
              {
                yPercent: 0,
                duration: 0.92,
                stagger: 0.14,
                ease: 'power4.out',
              },
              0.96
            );

            // Sequence E — Editorial Details (1.65s – 2.55s)
            master.to(
              detailItems,
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: MOTION.ease.architectural,
              },
              1.65
            );
          }

          // Signature Scroll-Driven Transformation (Desktop, geometry-aware safe expansion)
          const figureEl = section.querySelector('.projects-hero__figure');
          if (isDesktop && scrollFrame && figureEl && containerEl && bgTypoWrap && fgTypoWrap) {
            const computeSafeScale = () => {
              // Measure untransformed parent (.projects-hero__figure) so refreshes at non-zero scroll remain exact
              const frameRect = figureEl.getBoundingClientRect();
              const containerRect = containerEl.getBoundingClientRect();
              if (!frameRect.width || !frameRect.height || !containerRect.width) return 1;
              const leftClearance = Math.max(0, frameRect.left - containerRect.left);
              const rightClearance = Math.max(0, containerRect.right - frameRect.right);
              const symmetricAllowance = Math.min(leftClearance, rightClearance);
              const maxHorizontalScale = 1 + (2 * symmetricAllowance * 0.94) / frameRect.width;

              // Limit vertical expansion so upward shift preserves caption & supporting copy clearance
              const topClearance = Math.max(0, frameRect.top - containerRect.top);
              const maxVerticalScale = 1 + (2 * Math.min(topClearance, 72)) / frameRect.height;

              const safeLimit = Math.min(1.26, maxHorizontalScale, maxVerticalScale);
              return Number(gsap.utils.clamp(1, 1.28, safeLimit).toFixed(3));
            };

            const computeSafeY = () => {
              const frameHeight = figureEl.getBoundingClientRect().height;
              const scale = computeSafeScale();
              return -Math.round(frameHeight * (scale - 1) * 0.45);
            };

            const scrollTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.0,
                invalidateOnRefresh: true,
              },
            });

            scrollTl
              .fromTo(
                scrollFrame,
                { scale: 1, y: 0 },
                { scale: () => computeSafeScale(), y: () => computeSafeY(), ease: MOTION.ease.scrub },
                0
              )
              .fromTo(
                bgTypoWrap,
                { y: 0 },
                { y: -92, ease: MOTION.ease.scrub },
                0
              )
              .fromTo(
                fgTypoWrap,
                { y: 0 },
                { y: -48, ease: MOTION.ease.scrub },
                0
              )
              .fromTo(
                annotations,
                { opacity: 1 },
                { opacity: 0.35, ease: MOTION.ease.scrub },
                0
              );

            ScrollTrigger.refresh();
          }

          // Refined Pointer Depth (Desktop fine pointer only, separate transform owner)
          let removePointer = () => {};
          const pointerTarget = pointerDepthRef.current;
          if (canPointer && pointerTarget) {
            const xTo = gsap.quickTo(pointerTarget, 'x', { duration: 0.65, ease: 'power3.out' });
            const yTo = gsap.quickTo(pointerTarget, 'y', { duration: 0.65, ease: 'power3.out' });

            const onPointerMove = (e: PointerEvent) => {
              const rect = section.getBoundingClientRect();
              const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
              const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
              xTo(gsap.utils.clamp(-8, 8, nx * 8));
              yTo(gsap.utils.clamp(-8, 8, ny * 8));
            };

            const onPointerLeave = () => {
              xTo(0);
              yTo(0);
            };

            section.addEventListener('pointermove', onPointerMove, { passive: true });
            section.addEventListener('pointerleave', onPointerLeave);
            section.addEventListener('pointercancel', onPointerLeave);

            removePointer = () => {
              section.removeEventListener('pointermove', onPointerMove);
              section.removeEventListener('pointerleave', onPointerLeave);
              section.removeEventListener('pointercancel', onPointerLeave);
              gsap.set(pointerTarget, { x: 0, y: 0 });
            };
          }

          return () => {
            removePointer();
            if (entranceStateRef.current === 'running') {
              if (resizePendingRef.current) {
                applyCompletedEntranceState();
              } else {
                // Allow StrictMode or route remounts to replay the entrance cleanly
                entranceStateRef.current = 'idle';
              }
            }
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="projects-hero"
      className="projects-hero"
      aria-labelledby="projects-hero-heading"
    >
      <div className="container projects-hero__container">
        {/* Layer 01 — Subtle Architectural Registration Grid */}
        <div className="projects-hero__reg-grid" aria-hidden="true">
          <span className="projects-hero__rule projects-hero__rule--v projects-hero__rule--v-left" />
          <span className="projects-hero__rule projects-hero__rule--v projects-hero__rule--v-center" />
          <span className="projects-hero__rule projects-hero__rule--v projects-hero__rule--v-right" />
        </div>

        {/* Layer 05 (Top) — Minimal Editorial Metadata */}
        <div className="projects-hero__meta-row projects-hero__annotation">
          <span className="projects-hero__meta-item projects-hero__meta-index">
            <span className="projects-hero__meta-dot" aria-hidden="true" />
            01 / THE PROJECTS
          </span>
          <span className="projects-hero__meta-item projects-hero__meta-tag">
            FORM / SPACE / PURPOSE
          </span>
        </div>

        <div className="projects-hero__rule projects-hero__rule--h" aria-hidden="true" />

        {/* Architectural Gallery Layered Canvas */}
        <div className="projects-hero__stage">
          {/* Layer 02 — Oversized Background Typography */}
          <div className="projects-hero__bg-typo" aria-hidden="true">
            <span className="projects-hero__bg-line">
              <span className="projects-hero__bg-line-inner">BUILT</span>
            </span>
            <span className="projects-hero__bg-line">
              <span className="projects-hero__bg-line-inner">FORM</span>
            </span>
          </div>

          {/* Layer 03 — Central Architectural Photograph */}
          <figure className="projects-hero__figure">
            <div className="projects-hero__scroll-frame">
              <div className="projects-hero__aperture">
                <div ref={pointerDepthRef} className="projects-hero__pointer-depth">
                  <div className="projects-hero__image-settle">
                    {imageFailed ? (
                      <div
                        className="projects-hero__fallback"
                        role="img"
                        aria-label="Conceptual contemporary concrete and sandstone architectural pavilion study"
                      >
                        <span className="projects-hero__fallback-label">
                          CONCEPTUAL STUDY — IMAGE UNAVAILABLE
                        </span>
                      </div>
                    ) : (
                      <img
                        src={projectsHeroImg}
                        alt="Conceptual contemporary Indian architectural pavilion with cantilevered board-formed concrete volumes, honed sandstone planes, and a reflecting court in warm late-afternoon daylight"
                        width={1920}
                        height={1280}
                        loading="eager"
                        decoding="async"
                        className="projects-hero__image"
                        onError={() => setImageFailed(true)}
                      />
                    )}
                  </div>
                </div>
                <div className="projects-hero__scrim" aria-hidden="true" />
              </div>

              {/* Architectural Corner Registration Marks */}
              <span className="projects-hero__corner-mark projects-hero__corner-mark--tl" aria-hidden="true" />
              <span className="projects-hero__corner-mark projects-hero__corner-mark--tr" aria-hidden="true" />
              <span className="projects-hero__corner-mark projects-hero__corner-mark--bl" aria-hidden="true" />
              <span className="projects-hero__corner-mark projects-hero__corner-mark--br" aria-hidden="true" />
            </div>

            <figcaption className="projects-hero__caption projects-hero__detail-reveal">
              <span className="projects-hero__caption-id">FIG 01.01 / ARCHITECTURAL STUDY</span>
              <span className="projects-hero__caption-note">
                CONCEPTUAL STUDY — NOT A PROJECT RECORD
              </span>
            </figcaption>
          </figure>

          {/* Layer 04 — Foreground Typography Overlapping Photograph */}
          <div className="projects-hero__fg-typo">
            <h1 id="projects-hero-heading" className="projects-hero__h1">
              <span className="projects-hero__sr-only">BUILT FORM </span>
              <span className="projects-hero__fg-line">
                <span className="projects-hero__fg-line-inner">WITH</span>
              </span>
              <span className="projects-hero__fg-line">
                <span className="projects-hero__fg-line-inner projects-hero__fg-line-inner--accent">
                  PURPOSE.
                </span>
              </span>
            </h1>
          </div>

          {/* Layer 05 (Lower) — Supporting Copy & Plate Annotation */}
          <div className="projects-hero__footer-row projects-hero__detail-reveal">
            <p className="projects-hero__copy">
              From architectural vision to considered built environments.
            </p>
            <span className="projects-hero__plate-note projects-hero__annotation">
              GALLERY PLATE 01 / ARCHITECTURAL MONOGRAPH
            </span>
          </div>
        </div>

        <div
          className="projects-hero__rule projects-hero__rule--h projects-hero__rule--bottom projects-hero__detail-reveal"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
