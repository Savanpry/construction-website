import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, MOTION, ScrollTrigger, prefersReducedMotion, useGSAP } from '@/utils/gsap';
import {
  ProjectsTransformationGraphic,
  type TransformationGraphicVariant,
} from './ProjectsTransformationGraphic';
import './ProjectsTransformation.css';

/*
 * Proposed prototype content pending business-owner approval.
 * Conceptual architectural visualization (SVG-based multi-stage 3/4 axonometric study)
 * implemented in place of external image generation due to model quota exhaustion.
 * Does not represent a verified completed AAKAR BUILDCON project.
 */

type LayoutMode = 'sticky' | 'sequential';

interface TransformationStage {
  num: string;
  title: string;
  copy: string;
  variant: Exclude<TransformationGraphicVariant, 'interactive'>;
}

const STAGES: readonly TransformationStage[] = [
  {
    num: '01',
    title: 'Vision.',
    copy: 'An idea takes shape through proportion, alignment and intent.',
    variant: 'vision',
  },
  {
    num: '02',
    title: 'Form.',
    copy: 'Spatial relationships emerge as architectural intent becomes structure.',
    variant: 'form',
  },
  {
    num: '03',
    title: 'Reality.',
    copy: 'Material, light and detail bring architectural possibilities into focus.',
    variant: 'reality',
  },
] as const;

function getHeaderHeight(): number {
  if (typeof window === 'undefined') return 88;
  const headerEl = document.querySelector<HTMLElement>('.site-header');
  if (headerEl) {
    const measured = Math.round(headerEl.getBoundingClientRect().height);
    if (measured > 0) return measured;
  }
  const token = getComputedStyle(document.documentElement)
    .getPropertyValue('--header-height')
    .trim();
  const parsed = parseFloat(token);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 88;
}

function getInitialLayoutMode(): LayoutMode {
  if (typeof window === 'undefined') return 'sticky';
  if (prefersReducedMotion()) return 'sequential';
  if (window.innerWidth <= 1024 || window.innerHeight < 700) return 'sequential';
  return 'sticky';
}

export function ProjectsTransformation() {
  const sectionRef = useRef<HTMLElement>(null);
  const openingStateRef = useRef<'idle' | 'running' | 'completed'>('idle');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(getInitialLayoutMode);
  const layoutModeRef = useRef<LayoutMode>(layoutMode);
  layoutModeRef.current = layoutMode;

  const evaluateLayoutMode = useCallback((): LayoutMode => {
    if (typeof window === 'undefined') return 'sticky';

    if (prefersReducedMotion() || window.innerWidth <= 1024 || window.innerHeight < 700) {
      if (layoutModeRef.current !== 'sequential') {
        setLayoutMode('sequential');
      }
      return 'sequential';
    }

    const headerHeight = getHeaderHeight();
    const availableHeight = window.innerHeight - headerHeight;
    const section = sectionRef.current;

    if (!section || availableHeight < 420) {
      const next: LayoutMode = availableHeight < 420 ? 'sequential' : layoutModeRef.current;
      if (next !== layoutModeRef.current) setLayoutMode(next);
      return next;
    }

    let nextMode: LayoutMode = 'sticky';

    if (layoutModeRef.current === 'sticky') {
      const stageEl = section.querySelector<HTMLElement>('.pt-stage');
      if (stageEl && stageEl.offsetHeight > 0 && stageEl.scrollHeight > availableHeight + 2) {
        nextMode = 'sequential';
      }
    } else {
      const containerEl = section.querySelector<HTMLElement>('.container');
      const containerWidth = containerEl
        ? containerEl.clientWidth
        : Math.min(window.innerWidth - 96, 1344);
      const canvasWidth = Math.max(0, (containerWidth - 48) * 0.7);
      const estimatedStageHeight = Math.max(canvasWidth * (600 / 920) + 104, 360);
      if (estimatedStageHeight > availableHeight - 4) {
        nextMode = 'sequential';
      }
    }

    if (nextMode !== layoutModeRef.current) {
      setLayoutMode(nextMode);
    }
    return nextMode;
  }, []);

  useLayoutEffect(() => {
    evaluateLayoutMode();
  }, [evaluateLayoutMode, layoutMode]);

  useEffect(() => {
    let rafId = 0;
    let lastWidth = window.innerWidth;
    let lastHeight = window.innerHeight;
    let lastHeaderHeight = getHeaderHeight();

    const scheduleCheck = (forceRefresh = false) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const mode = evaluateLayoutMode();
        const w = window.innerWidth;
        const h = window.innerHeight;
        const hh = getHeaderHeight();
        const changed = forceRefresh || w !== lastWidth || h !== lastHeight || hh !== lastHeaderHeight;
        lastWidth = w;
        lastHeight = h;
        lastHeaderHeight = hh;

        if (changed && mode === 'sticky') {
          ScrollTrigger.refresh();
        }
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleCheck(false);
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
      const headerEl = document.querySelector<HTMLElement>('.site-header');
      if (headerEl) resizeObserver.observe(headerEl);
      if (sectionRef.current) resizeObserver.observe(sectionRef.current);
    }

    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => scheduleCheck(true);
    const handleOrientationOrResize = () => scheduleCheck(true);

    motionMql.addEventListener('change', handleMotionChange);
    window.addEventListener('orientationchange', handleOrientationOrResize);
    window.addEventListener('resize', handleOrientationOrResize);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) scheduleCheck(true);
    });

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      motionMql.removeEventListener('change', handleMotionChange);
      window.removeEventListener('orientationchange', handleOrientationOrResize);
      window.removeEventListener('resize', handleOrientationOrResize);
    };
  }, [evaluateLayoutMode]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const openRule = section.querySelector('.pt-open__rule');
      const openMeta = section.querySelectorAll('.pt-open__meta-item');
      const headlineInners = section.querySelectorAll('.pt-open__headline-inner');
      const openCopy = section.querySelector('.pt-open__copy');

      const track = section.querySelector<HTMLElement>('.pt-track');
      const stageEl = section.querySelector<HTMLElement>('.pt-stage');
      const canvasFrame = section.querySelector<HTMLElement>('.pt-track .pt-canvas');
      const stagePanels = Array.from(
        section.querySelectorAll<HTMLElement>('.pt-track .pt-stage-panel')
      );
      const progressFill = section.querySelector<HTMLElement>('.pt-progress__fill');

      const interactiveSvg = section.querySelector('.pt-svg--interactive');
      const drawPaths = interactiveSvg
        ? Array.from(
            interactiveSvg.querySelectorAll<SVGGeometryElement>(
              '.pt-vision-drafting [data-draw="true"]'
            )
          )
        : [];
      const visionDetails = interactiveSvg?.querySelector('.pt-vision-details') ?? null;
      const datumLayer = interactiveSvg?.querySelector('.pt-layer-datum') ?? null;
      const visionLayer = interactiveSvg?.querySelector('.pt-layer-vision') ?? null;
      const formLayer = interactiveSvg?.querySelector('.pt-layer-form') ?? null;
      const realityLayer = interactiveSvg?.querySelector('.pt-layer-reality') ?? null;

      const seqStages = Array.from(section.querySelectorAll<HTMLElement>('.pt-seq__stage'));

      const pathLengths = drawPaths.map((p) => {
        try {
          return Math.ceil(p.getTotalLength());
        } catch {
          return 420;
        }
      });

      const applyCompletedOpening = () => {
        if (openRule) gsap.set(openRule, { scaleX: 1, clearProps: 'transform' });
        gsap.set(openMeta, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (openCopy) gsap.set(openCopy, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (canvasFrame) gsap.set(canvasFrame, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        openingStateRef.current = 'completed';
      };

      if (prefersReducedMotion()) {
        applyCompletedOpening();
        gsap.set(seqStages, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        return;
      }

      // Section Opening Choreography (~1.5s)
      if (openingStateRef.current === 'completed') {
        applyCompletedOpening();
      } else {
        if (openRule) gsap.set(openRule, { scaleX: 0, transformOrigin: 'left center' });
        gsap.set(openMeta, { opacity: 0, y: 12 });
        gsap.set(headlineInners, { yPercent: 105 });
        if (openCopy) gsap.set(openCopy, { opacity: 0, y: 14 });
        if (canvasFrame && layoutMode === 'sticky') gsap.set(canvasFrame, { opacity: 0, y: 18 });

        const openTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
            onEnter: () => {
              openingStateRef.current = 'running';
              gsap.set(headlineInners, { willChange: 'transform' });
            },
          },
          onComplete: applyCompletedOpening,
        });

        if (openRule) {
          openTl.to(openRule, { scaleX: 1, duration: 0.75, ease: MOTION.ease.architectural }, 0);
        }
        openTl
          .to(
            openMeta,
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: MOTION.ease.architectural },
            0.08
          )
          .to(
            headlineInners,
            { yPercent: 0, duration: 0.9, stagger: 0.14, ease: MOTION.ease.architectural },
            0.18
          );
        if (openCopy) {
          openTl.to(openCopy, { opacity: 1, y: 0, duration: 0.7, ease: MOTION.ease.architectural }, 0.45);
        }
        if (canvasFrame && layoutMode === 'sticky') {
          openTl.to(canvasFrame, { opacity: 1, y: 0, duration: 0.85, ease: MOTION.ease.architectural }, 0.55);
        }
      }

      if (layoutMode === 'sticky' && track && stagePanels.length === 3) {
        // Primary architectural silhouette (.pt-vision-primary) stays visible at 0%;
        // secondary drafting details animate smoothly from 0% -> 28%.
        drawPaths.forEach((p, idx) => {
          const len = pathLengths[idx];
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        if (visionDetails) gsap.set(visionDetails, { opacity: 0 });
        if (datumLayer) gsap.set(datumLayer, { opacity: 0.32 });
        if (visionLayer) gsap.set(visionLayer, { opacity: 1 });
        if (formLayer) gsap.set(formLayer, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
        if (realityLayer) gsap.set(realityLayer, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
        if (progressFill) gsap.set(progressFill, { scaleX: 0, transformOrigin: 'left center' });

        gsap.set(stagePanels[0], { autoAlpha: 1, y: 0 });
        gsap.set(stagePanels[1], { autoAlpha: 0, y: 20 });
        gsap.set(stagePanels[2], { autoAlpha: 0, y: 20 });

        const scrubTl = gsap.timeline({
          scrollTrigger: {
            trigger: track,
            start: () => `top top+=${getHeaderHeight()}`,
            end: () => {
              const h = getHeaderHeight();
              const stageH = stageEl
                ? stageEl.getBoundingClientRect().height
                : window.innerHeight - h;
              return `bottom top+=${Math.round(h + stageH)}`;
            },
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        if (progressFill) {
          scrubTl.to(progressFill, { scaleX: 1, ease: 'none', duration: 1 }, 0);
        }

        // 0% – 28%: Stage 01 Vision (secondary drafting details & datum grid develop over visible silhouette)
        if (datumLayer) {
          scrubTl.to(datumLayer, { opacity: 0.9, duration: 0.18, ease: 'none' }, 0);
        }
        if (visionDetails) {
          scrubTl.to(visionDetails, { opacity: 1, duration: 0.18, ease: 'power1.out' }, 0.04);
        }
        drawPaths.forEach((p, idx) => {
          scrubTl.to(
            p,
            {
              strokeDashoffset: 0,
              duration: 0.2,
              ease: 'power2.out',
            },
            idx * 0.008
          );
        });

        // Non-overlapping transition: 01 exits [0.26 -> 0.32], 02 enters [0.34 -> 0.40]
        scrubTl
          .to(stagePanels[0], { autoAlpha: 0, y: -16, duration: 0.06, ease: 'power2.in' }, 0.26)
          .to(stagePanels[1], { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.34);

        // 32% – 62%: Stage 02 Form
        if (formLayer) {
          scrubTl.to(
            formLayer,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.28,
              ease: 'power2.inOut',
            },
            0.32
          );
        }
        if (datumLayer) {
          scrubTl.to(datumLayer, { opacity: 0.45, duration: 0.18, ease: 'none' }, 0.4);
        }

        // Non-overlapping transition: 02 exits [0.60 -> 0.66], 03 enters [0.68 -> 0.74]
        scrubTl
          .to(stagePanels[1], { autoAlpha: 0, y: -16, duration: 0.06, ease: 'power2.in' }, 0.6)
          .to(stagePanels[2], { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.68);

        // 66% – 100%: Stage 03 Reality
        if (realityLayer) {
          scrubTl.to(
            realityLayer,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.28,
              ease: 'power2.inOut',
            },
            0.66
          );
        }
        if (datumLayer) {
          scrubTl.to(datumLayer, { opacity: 0.16, duration: 0.2, ease: 'none' }, 0.72);
        }
        if (visionLayer) {
          scrubTl.to(visionLayer, { opacity: 0.24, duration: 0.2, ease: 'none' }, 0.74);
        }
      } else if (layoutMode === 'sequential' && seqStages.length > 0) {
        seqStages.forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: MOTION.ease.architectural,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: item,
                start: 'top 84%',
                once: true,
              },
            }
          );
        });
      }

      return () => {
        if (openingStateRef.current === 'running') {
          openingStateRef.current = 'completed';
        }
        gsap.set(headlineInners, { clearProps: 'willChange' });
      };
    },
    { scope: sectionRef, dependencies: [layoutMode], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      className="projects-transformation"
      data-layout-mode={layoutMode}
      aria-labelledby="projects-transformation-heading"
    >
      <div className="container">
        {/* Section Opening */}
        <header className="pt-open">
          <div className="pt-open__meta-row">
            <span className="pt-open__meta-item pt-open__meta-index">
              <span className="pt-open__meta-dot" aria-hidden="true" />
              04 // TRANSFORMATION
            </span>
            <span className="pt-open__meta-item pt-open__meta-tag">
              CONCEPTUAL ARCHITECTURAL STUDY
            </span>
          </div>

          <div className="pt-open__rule" aria-hidden="true" />

          <div className="pt-open__grid">
            <h2 id="projects-transformation-heading" className="pt-open__headline">
              <span className="pt-open__headline-line">
                <span className="pt-open__headline-inner">From Vision</span>
              </span>
              <span className="pt-open__headline-line">
                <span className="pt-open__headline-inner pt-open__headline-inner--accent">
                  to Reality.
                </span>
              </span>
            </h2>

            <p className="pt-open__copy">
              Every built work begins as an architectural proposition—refined through proportion,
              spatial massing, material discipline and natural light.
            </p>
          </div>
        </header>

        {/* Desktop Sticky Transformation Track (30% Narrative / 70% Visual Canvas) */}
        <div className="pt-track">
          <div className="pt-stage">
            <div className="pt-stage__left">
              <div className="pt-stages-stack">
                {STAGES.map((stage) => (
                  <article key={stage.num} className="pt-stage-panel">
                    <span className="pt-stage__num">{stage.num}</span>
                    <h3 className="pt-stage__title">{stage.title}</h3>
                    <p className="pt-stage__copy">{stage.copy}</p>
                  </article>
                ))}
              </div>

              <div className="pt-progress" aria-hidden="true">
                <div className="pt-progress__header">
                  <span className="pt-progress__label">TRANSFORMATION SEQUENCE</span>
                  <span className="pt-progress__steps">01 — 02 — 03</span>
                </div>
                <div className="pt-progress__rail">
                  <span className="pt-progress__fill" />
                </div>
              </div>
            </div>

            <figure className="pt-canvas">
              <div className="pt-canvas__frame">
                <ProjectsTransformationGraphic variant="interactive" />
              </div>
              <figcaption className="pt-canvas__caption">
                <span>TEMPORAL PAVILION — AXONOMETRIC STUDY</span>
                <span className="pt-canvas__disclosure">
                  CONCEPTUAL ARCHITECTURAL VISUALIZATION — NOT A PROJECT RECORD
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Sequential Fallback for Tablet, Mobile, Insufficient-Height Desktop & Reduced Motion */}
        <div className="pt-seq">
          {STAGES.map((stage) => (
            <article key={stage.num} className="pt-seq__stage">
              <div className="pt-seq__header">
                <span className="pt-stage__num">{stage.num}</span>
                <h3 className="pt-stage__title">{stage.title}</h3>
                <p className="pt-stage__copy">{stage.copy}</p>
              </div>
              <figure className="pt-canvas">
                <div className="pt-canvas__frame">
                  <ProjectsTransformationGraphic variant={stage.variant} />
                </div>
              </figure>
            </article>
          ))}

          <p className="pt-seq__disclosure">
            <span>TEMPORAL PAVILION — AXONOMETRIC STUDY</span>
            <span className="pt-canvas__disclosure">
              CONCEPTUAL ARCHITECTURAL VISUALIZATION — NOT A PROJECT RECORD
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
