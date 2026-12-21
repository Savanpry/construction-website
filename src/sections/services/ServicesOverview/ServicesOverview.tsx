import { useLayoutEffect, useRef, useState } from 'react';
import {
  gsap,
  MOTION,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '@/utils/gsap';
import './ServicesOverview.css';

interface CapabilityItem {
  index: string;
  shortLabel: string;
  title: string;
  description: string;
}

// Proposed prototype brand copy — confirm final copy with business.
const CAPABILITIES: readonly CapabilityItem[] = [
  {
    index: '01',
    shortLabel: 'CONSTRUCTION',
    title: 'Construction & Execution',
    description:
      'Considered execution that translates architectural intent into built form.',
  },
  {
    index: '02',
    shortLabel: 'PLANNING',
    title: 'Planning & Coordination',
    description:
      'A coordinated approach connecting project requirements, resources, and construction processes.',
  },
  {
    index: '03',
    shortLabel: 'ENGINEERING',
    title: 'Engineering & Technical Insight',
    description:
      'Technical understanding that informs practical decisions throughout the building process.',
  },
  {
    index: '04',
    shortLabel: 'DELIVERY',
    title: 'Quality & Project Delivery',
    description:
      'Attention to detail, accountability, and consistency from planning through completion.',
  },
];

type OverviewMode =
  | 'sticky-desktop'
  | 'non-sticky-desktop'
  | 'mobile'
  | 'reduced-motion';

const DESKTOP_QUERY = '(min-width: 961px)';
const STICKY_ELIGIBLE_QUERY =
  '(min-width: 961px) and (hover: hover) and (pointer: fine)';
const NEUTRAL_STAGE_LABEL = 'INTEGRATED CAPABILITY STUDY';

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

interface CapabilityBoundaries {
  b0: number;
  b1: number;
  b2: number;
  b3: number;
}

function computeCapabilityBoundaries(
  listEl: HTMLElement,
  items: HTMLElement[],
): CapabilityBoundaries {
  const vh = window.innerHeight || 900;
  const listRect = listEl.getBoundingClientRect();
  const scrollY = window.scrollY;
  const listTop = listRect.top + scrollY;
  const listBottom = listRect.bottom + scrollY;

  const scrollStart = listTop - 0.76 * vh;
  const scrollEnd = listBottom - 0.66 * vh;
  const totalDistance = Math.max(1, scrollEnd - scrollStart);

  const normalized = items.map((item) => {
    const itemTop = item.getBoundingClientRect().top + scrollY;
    const triggerScroll = itemTop - 0.68 * vh;
    return (triggerScroll - scrollStart) / totalDistance;
  });

  const b0 = clamp(normalized[0] ?? 0.08, 0.04, 0.14);
  const b1 = clamp(Math.max(normalized[1] ?? 0.3, b0 + 0.16), 0.22, 0.42);
  const b2 = clamp(Math.max(normalized[2] ?? 0.56, b1 + 0.18), 0.44, 0.68);
  const b3 = clamp(Math.max(normalized[3] ?? 0.8, b2 + 0.16), 0.68, 0.86);

  return { b0, b1, b2, b3 };
}

function prepareSvgStrokes(elements: SVGGeometryElement[]): number[] {
  return elements.map((el) => {
    let length = 140;
    try {
      if (typeof el.getTotalLength === 'function') {
        const measured = el.getTotalLength();
        if (Number.isFinite(measured) && measured > 0) {
          length = Math.ceil(measured) + 2;
        }
      }
    } catch {
      // Fallback to default length
    }
    el.style.strokeDasharray = `${length}`;
    el.style.strokeDashoffset = `${length}`;
    return length;
  });
}

function clearSvgStrokes(elements: SVGGeometryElement[]) {
  elements.forEach((el) => {
    el.style.strokeDasharray = '';
    el.style.strokeDashoffset = '';
  });
}

/**
 * Adds a staggered SVG stroke-draw group whose total elapsed span
 * (individual duration + stagger across all items) fits strictly within `stageSpan`.
 */
function addBoundedStrokeStage(
  tl: gsap.core.Timeline,
  elements: SVGGeometryElement[],
  start: number,
  stageSpan: number,
  staggerShare = 0.28,
) {
  if (elements.length === 0 || stageSpan <= 0) return;
  const count = elements.length;
  const totalStagger = count > 1 ? stageSpan * staggerShare : 0;
  const eachStagger = count > 1 ? totalStagger / (count - 1) : 0;
  const eachDuration = Math.max(0.01, stageSpan - totalStagger);

  tl.to(
    elements,
    {
      strokeDashoffset: 0,
      duration: eachDuration,
      stagger: eachStagger,
    },
    start,
  );
}

export function ServicesOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualColRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const listColRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const stageLabelRef = useRef<HTMLSpanElement>(null);

  const [overviewMode, setOverviewMode] = useState<OverviewMode>(() => {
    if (typeof window === 'undefined') return 'mobile';
    if (prefersReducedMotion()) return 'reduced-motion';
    return window.matchMedia(DESKTOP_QUERY).matches
      ? 'non-sticky-desktop'
      : 'mobile';
  });
  const [layoutEpoch, setLayoutEpoch] = useState(0);

  const overviewModeRef = useRef<OverviewMode>(overviewMode);
  overviewModeRef.current = overviewMode;

  const startedRef = useRef({
    header: false,
    items: [false, false, false, false],
    oneTimeSvg: false,
  });

  // Evaluate sticky eligibility, exact sticky top offset, and overview mode
  useLayoutEffect(() => {
    let isMounted = true;
    let resizeTimer: number | undefined;
    let lastFigureH = 0;
    let lastListH = 0;

    const evaluateMode = (shouldRebuildOnDesktop = false) => {
      if (!isMounted) return;
      const section = sectionRef.current;
      const visualCol = visualColRef.current;
      const stickyEl = stickyRef.current;
      const figure = figureRef.current;
      const listCol = listColRef.current;
      if (!section || !visualCol || !stickyEl || !figure || !listCol) return;

      if (prefersReducedMotion()) {
        section.dataset.sticky = 'false';
        section.dataset.overviewMode = 'reduced-motion';
        section.style.removeProperty('--overview-sticky-top');
        if (overviewModeRef.current !== 'reduced-motion') {
          overviewModeRef.current = 'reduced-motion';
          setOverviewMode('reduced-motion');
        }
        return;
      }

      if (!window.matchMedia(DESKTOP_QUERY).matches) {
        section.dataset.sticky = 'false';
        section.dataset.overviewMode = 'mobile';
        section.style.removeProperty('--overview-sticky-top');
        if (overviewModeRef.current !== 'mobile') {
          overviewModeRef.current = 'mobile';
          setOverviewMode('mobile');
        }
        return;
      }

      const pointerEligible = window.matchMedia(STICKY_ELIGIBLE_QUERY).matches;
      const headerEl = document.querySelector<HTMLElement>(
        '.site-header, header',
      );
      const headerHeight = headerEl
        ? headerEl.getBoundingClientRect().height
        : 88;
      const clearance = clamp(Math.round(window.innerHeight * 0.025), 20, 32);
      const resolvedStickyTop = Math.ceil(headerHeight + clearance);
      section.style.setProperty(
        '--overview-sticky-top',
        `${resolvedStickyTop}px`,
      );

      const bottomClearance = 24;
      const figureHeight = figure.getBoundingClientRect().height;
      const listHeight = listCol.getBoundingClientRect().height;
      const visualColHeight = visualCol.getBoundingClientRect().height;

      const figureFits =
        resolvedStickyTop + figureHeight + bottomClearance <=
        window.innerHeight;
      const availableTravel = Math.max(visualColHeight, listHeight) - figureHeight;
      const hasMeaningfulTravel = availableTravel >= 80;
      const stickyEligible =
        pointerEligible && figureFits && hasMeaningfulTravel;

      const nextMode: OverviewMode = stickyEligible
        ? 'sticky-desktop'
        : 'non-sticky-desktop';

      section.dataset.sticky = stickyEligible ? 'true' : 'false';
      section.dataset.overviewMode = nextMode;
      section.dataset.stickyMetrics = JSON.stringify({
        headerHeight: Math.round(headerHeight),
        resolvedStickyTop,
        visualColHeight: Math.round(visualColHeight),
        figureHeight: Math.round(figureHeight),
        availableTravel: Math.round(availableTravel),
      });

      if (overviewModeRef.current !== nextMode) {
        overviewModeRef.current = nextMode;
        setOverviewMode(nextMode);
      } else if (shouldRebuildOnDesktop && nextMode === 'sticky-desktop') {
        setLayoutEpoch((prev) => prev + 1);
      } else if (shouldRebuildOnDesktop) {
        ScrollTrigger.refresh();
      }
    };

    const scheduleEvaluation = (shouldRebuild = false) => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => evaluateMode(shouldRebuild), 120);
    };

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const stickyMq = window.matchMedia(STICKY_ELIGIBLE_QUERY);

    evaluateMode(false);

    const onViewportChange = () => scheduleEvaluation(true);
    const onMediaChange = () => evaluateMode(true);

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    reducedMq.addEventListener('change', onMediaChange);
    desktopMq.addEventListener('change', onMediaChange);
    stickyMq.addEventListener('change', onMediaChange);
    document.fonts?.ready
      .then(() => {
        if (isMounted) evaluateMode(true);
      })
      .catch(() => {});

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        const figH = Math.round(
          figureRef.current?.getBoundingClientRect().height ?? 0,
        );
        const lstH = Math.round(
          listColRef.current?.getBoundingClientRect().height ?? 0,
        );
        if (
          Math.abs(figH - lastFigureH) >= 2 ||
          Math.abs(lstH - lastListH) >= 2
        ) {
          lastFigureH = figH;
          lastListH = lstH;
          scheduleEvaluation(true);
        }
      });
      if (figureRef.current) resizeObserver.observe(figureRef.current);
      if (listColRef.current) resizeObserver.observe(listColRef.current);
    }

    return () => {
      isMounted = false;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      reducedMq.removeEventListener('change', onMediaChange);
      desktopMq.removeEventListener('change', onMediaChange);
      stickyMq.removeEventListener('change', onMediaChange);
      resizeObserver?.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const listEl = listRef.current;
      const svgEl = svgRef.current;
      const figureEl = figureRef.current;
      if (!section || !listEl || !svgEl || !figureEl) return;

      const items = gsap.utils.toArray<HTMLElement>(
        '.services-overview__item',
        listEl,
      );
      const guideStrokes = gsap.utils.toArray<SVGGeometryElement>(
        '.svg-guide-stroke',
        svgEl,
      );
      const state1Strokes = gsap.utils.toArray<SVGGeometryElement>(
        '.svg-state-1',
        svgEl,
      );
      const state2Strokes = gsap.utils.toArray<SVGGeometryElement>(
        '.svg-state-2',
        svgEl,
      );
      const state3Strokes = gsap.utils.toArray<SVGGeometryElement>(
        '.svg-state-3',
        svgEl,
      );
      const state4Strokes = gsap.utils.toArray<SVGGeometryElement>(
        '.svg-state-4',
        svgEl,
      );
      const svgNodes = gsap.utils.toArray<SVGElement>('.svg-node', svgEl);
      const svgLabels = gsap.utils.toArray<SVGElement>('.svg-label-el', svgEl);
      const allStrokes = [
        ...guideStrokes,
        ...state1Strokes,
        ...state2Strokes,
        ...state3Strokes,
        ...state4Strokes,
      ];

      const setScrollActiveCapability = (activeIdx: number) => {
        const clampedIdx = clamp(activeIdx, 0, CAPABILITIES.length - 1);
        const cap = CAPABILITIES[clampedIdx];
        section.dataset.activeCapability = cap.index;
        items.forEach((item, idx) => {
          item.dataset.active = idx === clampedIdx ? 'true' : 'false';
        });
        if (stageLabelRef.current) {
          stageLabelRef.current.textContent = `STAGE ${cap.index} / 04 — ${cap.shortLabel}`;
        }
      };

      const setNeutralStudyState = () => {
        section.dataset.activeCapability = 'all';
        items.forEach((item) => {
          item.dataset.active = 'false';
        });
        if (stageLabelRef.current) {
          stageLabelRef.current.textContent = NEUTRAL_STAGE_LABEL;
        }
      };

      // Reduced motion: immediate static final state with neutral study label
      if (overviewMode === 'reduced-motion') {
        startedRef.current.header = true;
        startedRef.current.items = [true, true, true, true];
        startedRef.current.oneTimeSvg = true;
        clearSvgStrokes(allStrokes);
        gsap.set([...svgNodes, ...svgLabels], {
          opacity: 1,
          clearProps: 'transform',
        });
        setNeutralStudyState();
        return;
      }

      const activeTimelines: gsap.core.Timeline[] = [];

      // 1. Editorial Header & Intro Entrance (plays once)
      if (!startedRef.current.header) {
        const headerTl = gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            scrollTrigger: {
              trigger: '.services-overview__header',
              start: 'top 84%',
              once: true,
              onEnter: () => {
                startedRef.current.header = true;
              },
            },
          })
          .from('.services-overview__meta-item', {
            y: 12,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          })
          .from(
            '.services-overview__divider',
            {
              scaleX: 0,
              duration: 0.9,
              clearProps: 'transform',
            },
            0.08,
          )
          .from(
            '.services-overview__eyebrow',
            {
              y: 12,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.16,
          )
          .from(
            '.services-overview__headline-inner',
            {
              yPercent: 105,
              duration: 0.95,
              stagger: 0.14,
              clearProps: 'transform',
            },
            0.22,
          )
          .from(
            '.services-overview__subtext',
            {
              y: 14,
              opacity: 0,
              duration: 0.7,
              clearProps: 'transform,opacity',
            },
            0.42,
          );
        activeTimelines.push(headerTl);
      }

      // 2. Independent Capabilities Index Reveals (plays once per item)
      items.forEach((item, idx) => {
        if (startedRef.current.items[idx]) return;
        const itemDivider = item.querySelector(
          '.services-overview__item-divider',
        );
        const itemIndex = item.querySelector('.services-overview__item-index');
        const itemTitle = item.querySelector(
          '.services-overview__item-title-inner',
        );
        const itemDesc = item.querySelector('.services-overview__item-desc');

        const itemTl = gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            scrollTrigger: {
              trigger: item,
              start: 'top 86%',
              once: true,
              onEnter: () => {
                startedRef.current.items[idx] = true;
              },
            },
          })
          .from(itemDivider, {
            scaleX: 0,
            duration: 0.75,
            clearProps: 'transform',
          })
          .from(
            itemIndex,
            {
              y: 10,
              opacity: 0,
              duration: 0.5,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .from(
            itemTitle,
            {
              yPercent: 105,
              duration: 0.8,
              clearProps: 'transform',
            },
            0.12,
          )
          .from(
            itemDesc,
            {
              y: 12,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.24,
          );

        activeTimelines.push(itemTl);
      });

      // 3. Architectural SVG Choreography
      if (overviewMode === 'sticky-desktop') {
        prepareSvgStrokes(allStrokes);
        gsap.set([...svgNodes, ...svgLabels], { opacity: 0 });
        setScrollActiveCapability(0);

        const boundaries = computeCapabilityBoundaries(listEl, items);
        section.dataset.boundaries = JSON.stringify({
          b0: Number(boundaries.b0.toFixed(3)),
          b1: Number(boundaries.b1.toFixed(3)),
          b2: Number(boundaries.b2.toFixed(3)),
          b3: Number(boundaries.b3.toFixed(3)),
        });

        let lastActiveIdx = -1;

        const svgTl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: listEl,
            start: 'top 76%',
            end: 'bottom 66%',
            scrub: 0.15,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            // Synchronize active capability & stage label with actual interpolated SVG progress
            const p = svgTl.progress();
            let nextIdx = 0;
            if (p >= boundaries.b3) nextIdx = 3;
            else if (p >= boundaries.b2) nextIdx = 2;
            else if (p >= boundaries.b1) nextIdx = 1;

            if (nextIdx !== lastActiveIdx) {
              lastActiveIdx = nextIdx;
              setScrollActiveCapability(nextIdx);
            }
          },
        });

        // Stage 01 Lead-In + Construction Framework (0 -> b1)
        const guideSpan = Math.max(0.04, boundaries.b0);
        const s1Span = Math.max(0.12, boundaries.b1 - boundaries.b0);
        const s2Span = Math.max(0.12, boundaries.b2 - boundaries.b1);
        const s3Span = Math.max(0.12, boundaries.b3 - boundaries.b2);
        const s4Span = Math.max(0.1, 1 - boundaries.b3);

        addBoundedStrokeStage(svgTl, guideStrokes, 0, guideSpan, 0.25);
        addBoundedStrokeStage(
          svgTl,
          state1Strokes,
          boundaries.b0,
          s1Span,
          0.3,
        );

        // Stage 02: Planning & Coordination (b1 -> b2)
        addBoundedStrokeStage(
          svgTl,
          state2Strokes,
          boundaries.b1,
          s2Span,
          0.3,
        );

        // Stage 03: Engineering & Technical Insight (b2 -> b3)
        addBoundedStrokeStage(
          svgTl,
          state3Strokes,
          boundaries.b2,
          s3Span * 0.82,
          0.3,
        );
        if (svgNodes.length > 0) {
          svgTl.to(
            svgNodes,
            {
              opacity: 1,
              duration: s3Span * 0.14,
              stagger: (s3Span * 0.1) / Math.max(1, svgNodes.length - 1),
            },
            boundaries.b2 + s3Span * 0.72,
          );
        }

        // Stage 04: Quality & Project Delivery (b3 -> 1.0)
        addBoundedStrokeStage(
          svgTl,
          state4Strokes,
          boundaries.b3,
          s4Span * 0.85,
          0.25,
        );
        if (svgLabels.length > 0) {
          svgTl.to(
            svgLabels,
            {
              opacity: 1,
              duration: s4Span * 0.15,
            },
            boundaries.b3 + s4Span * 0.85,
          );
        }

        section.dataset.timelineDuration = svgTl.totalDuration().toFixed(3);
        activeTimelines.push(svgTl);
      } else {
        // Mobile, Tablet, and Non-Sticky Desktop: Concise one-time SVG drawing & neutral study label
        setNeutralStudyState();
        if (startedRef.current.oneTimeSvg) {
          clearSvgStrokes(allStrokes);
          gsap.set([...svgNodes, ...svgLabels], { opacity: 1 });
        } else {
          prepareSvgStrokes(allStrokes);
          gsap.set([...svgNodes, ...svgLabels], { opacity: 0 });

          const oneTimeTl = gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: figureEl,
                start: 'top 82%',
                once: true,
                onEnter: () => {
                  startedRef.current.oneTimeSvg = true;
                },
              },
            })
            .to(guideStrokes, {
              strokeDashoffset: 0,
              duration: 0.45,
              stagger: 0.018,
            })
            .to(
              state1Strokes,
              { strokeDashoffset: 0, duration: 0.55, stagger: 0.02 },
              0.15,
            )
            .to(
              state2Strokes,
              { strokeDashoffset: 0, duration: 0.55, stagger: 0.02 },
              0.35,
            )
            .to(
              state3Strokes,
              { strokeDashoffset: 0, duration: 0.55, stagger: 0.02 },
              0.55,
            )
            .to(
              state4Strokes,
              { strokeDashoffset: 0, duration: 0.55, stagger: 0.02 },
              0.72,
            )
            .to(
              [...svgNodes, ...svgLabels],
              { opacity: 1, duration: 0.4, stagger: 0.025 },
              0.88,
            );

          section.dataset.timelineDuration = oneTimeTl
            .totalDuration()
            .toFixed(3);
          activeTimelines.push(oneTimeTl);
        }
      }

      return () => {
        activeTimelines.forEach((tl) => tl.kill());
        activeTimelines.length = 0;
        clearSvgStrokes(allStrokes);
      };
    },
    {
      scope: sectionRef,
      dependencies: [overviewMode, layoutEpoch],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sectionRef}
      className="services-overview"
      aria-labelledby="services-overview-heading"
      data-sticky="false"
      data-overview-mode={overviewMode}
      data-active-capability="01"
    >
      <div className="container">
        {/* Section Metadata */}
        <header className="services-overview__header">
          <div className="services-overview__meta">
            <span className="services-overview__meta-item services-overview__meta-label">
              <span className="services-overview__marker" aria-hidden="true" />
              <span>02 / OUR EXPERTISE</span>
            </span>
            <span className="services-overview__meta-item services-overview__meta-tag">
              THINK / PLAN / BUILD
            </span>
          </div>
          <div className="services-overview__divider" aria-hidden="true" />
        </header>

        {/* Editorial Introduction */}
        <div className="services-overview__intro">
          <p className="services-overview__eyebrow">A CONSIDERED APPROACH</p>
          <h2
            id="services-overview-heading"
            className="services-overview__headline"
          >
            <span className="services-overview__headline-mask">
              <span className="services-overview__headline-inner">
                Beyond construction.
              </span>
            </span>
            <span className="services-overview__headline-mask">
              <span className="services-overview__headline-inner services-overview__headline-accent">
                Built around purpose.
              </span>
            </span>
          </h2>
          <p className="services-overview__subtext">
            We bring architectural understanding, technical discipline, and
            thoughtful execution together — approaching every stage of
            construction with clarity, coordination, and purpose.
          </p>
        </div>

        {/* Asymmetric Capabilities Index & Architectural Study */}
        <div className="services-overview__grid">
          <div ref={listColRef} className="services-overview__list-col">
            <ol ref={listRef} className="services-overview__list">
              {CAPABILITIES.map((cap) => (
                <li
                  key={cap.index}
                  className="services-overview__item"
                  data-active="false"
                >
                  <div
                    className="services-overview__item-divider"
                    aria-hidden="true"
                  />
                  <div className="services-overview__item-row">
                    <span className="services-overview__item-index">
                      {cap.index}
                    </span>
                    <div className="services-overview__item-content">
                      <h3 className="services-overview__item-title">
                        <span className="services-overview__item-title-mask">
                          <span className="services-overview__item-title-inner">
                            {cap.title}
                          </span>
                        </span>
                      </h3>
                      <p className="services-overview__item-desc">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div
              className="services-overview__item-bottom-rule"
              aria-hidden="true"
            />
          </div>

          <div ref={visualColRef} className="services-overview__visual-col">
            <div ref={stickyRef} className="services-overview__sticky">
              <figure ref={figureRef} className="services-overview__figure">
                <div className="services-overview__stage-bar">
                  <span
                    ref={stageLabelRef}
                    className="services-overview__stage-active"
                  >
                    {NEUTRAL_STAGE_LABEL}
                  </span>
                  <span>SECTION STUDY A–E</span>
                </div>

                <div className="services-overview__svg-wrap">
                  <svg
                    ref={svgRef}
                    className="services-overview__svg"
                    viewBox="0 0 560 460"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    focusable="false"
                  >
                    {/* Layer 0: Architectural Datum & Construction Guides */}
                    <g
                      stroke="rgba(21, 21, 21, 0.16)"
                      strokeWidth="0.75"
                      strokeDasharray="3 4"
                    >
                      <line
                        className="svg-guide-stroke"
                        x1="68"
                        y1="44"
                        x2="68"
                        y2="416"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="168"
                        y1="44"
                        x2="168"
                        y2="416"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="280"
                        y1="44"
                        x2="280"
                        y2="416"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="392"
                        y1="44"
                        x2="392"
                        y2="416"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="492"
                        y1="44"
                        x2="492"
                        y2="416"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="36"
                        y1="104"
                        x2="524"
                        y2="104"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="36"
                        y1="176"
                        x2="524"
                        y2="176"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="36"
                        y1="264"
                        x2="524"
                        y2="264"
                      />
                      <line
                        className="svg-guide-stroke"
                        x1="36"
                        y1="352"
                        x2="524"
                        y2="352"
                      />
                    </g>

                    {/* State 01: Construction & Execution — Primary Structural Framework */}
                    <g stroke="#151515" strokeWidth="1.5">
                      <path
                        className="svg-state-1"
                        d="M44 352 H516 M84 352 V372 H140 V352 M196 352 V372 H252 V352 M308 352 V372 H364 V352 M420 352 V372 H476 V352"
                      />
                      <line
                        className="svg-state-1"
                        x1="112"
                        y1="352"
                        x2="112"
                        y2="118"
                      />
                      <line
                        className="svg-state-1"
                        x1="224"
                        y1="352"
                        x2="224"
                        y2="118"
                      />
                      <line
                        className="svg-state-1"
                        x1="336"
                        y1="352"
                        x2="336"
                        y2="118"
                      />
                      <line
                        className="svg-state-1"
                        x1="448"
                        y1="352"
                        x2="448"
                        y2="118"
                      />
                      <line
                        className="svg-state-1"
                        x1="68"
                        y1="176"
                        x2="492"
                        y2="176"
                      />
                      <line
                        className="svg-state-1"
                        x1="68"
                        y1="264"
                        x2="492"
                        y2="264"
                      />
                    </g>

                    {/* State 02: Planning & Coordination — Spatial Organization & Bay Geometry */}
                    <g stroke="rgba(21, 21, 21, 0.65)" strokeWidth="1">
                      <rect
                        className="svg-state-2"
                        x="68"
                        y="214"
                        width="156"
                        height="10"
                      />
                      <rect
                        className="svg-state-2"
                        x="336"
                        y="214"
                        width="156"
                        height="10"
                      />
                      <rect
                        className="svg-state-2"
                        x="236"
                        y="186"
                        width="88"
                        height="156"
                      />
                      <line
                        className="svg-state-2"
                        x1="168"
                        y1="176"
                        x2="168"
                        y2="352"
                      />
                      <line
                        className="svg-state-2"
                        x1="392"
                        y1="176"
                        x2="392"
                        y2="352"
                      />
                      <line
                        className="svg-state-2"
                        x1="280"
                        y1="118"
                        x2="280"
                        y2="352"
                        stroke="#7c6547"
                      />
                    </g>

                    {/* State 03: Engineering & Technical Insight — Bracing, Load Paths & Connections */}
                    <g stroke="#7c6547" strokeWidth="1.25">
                      <line
                        className="svg-state-3"
                        x1="112"
                        y1="264"
                        x2="224"
                        y2="176"
                      />
                      <line
                        className="svg-state-3"
                        x1="336"
                        y1="176"
                        x2="448"
                        y2="264"
                      />
                      <line
                        className="svg-state-3"
                        x1="112"
                        y1="352"
                        x2="224"
                        y2="264"
                      />
                      <line
                        className="svg-state-3"
                        x1="336"
                        y1="264"
                        x2="448"
                        y2="352"
                      />
                      <path
                        className="svg-state-3"
                        d="M68 176 Q112 132 224 148 M336 148 Q448 132 492 176"
                      />
                    </g>

                    {/* Structural Connection Pin Nodes */}
                    <g fill="#FAF8F3" stroke="#7c6547" strokeWidth="1.5">
                      <circle className="svg-node" cx="112" cy="176" r="4" />
                      <circle className="svg-node" cx="224" cy="176" r="4" />
                      <circle className="svg-node" cx="336" cy="176" r="4" />
                      <circle className="svg-node" cx="448" cy="176" r="4" />
                      <circle className="svg-node" cx="112" cy="264" r="4" />
                      <circle className="svg-node" cx="224" cy="264" r="4" />
                      <circle className="svg-node" cx="336" cy="264" r="4" />
                      <circle className="svg-node" cx="448" cy="264" r="4" />
                    </g>

                    {/* State 04: Quality & Project Delivery — Resolved Architectural Envelope */}
                    <g stroke="#151515" strokeWidth="1.6">
                      <rect
                        className="svg-state-4"
                        x="48"
                        y="98"
                        width="464"
                        height="20"
                      />
                      <line
                        className="svg-state-4"
                        x1="68"
                        y1="118"
                        x2="68"
                        y2="352"
                      />
                      <line
                        className="svg-state-4"
                        x1="492"
                        y1="118"
                        x2="492"
                        y2="352"
                      />
                      <line
                        className="svg-state-4"
                        x1="140"
                        y1="118"
                        x2="140"
                        y2="176"
                      />
                      <line
                        className="svg-state-4"
                        x1="196"
                        y1="118"
                        x2="196"
                        y2="176"
                      />
                      <line
                        className="svg-state-4"
                        x1="364"
                        y1="118"
                        x2="364"
                        y2="176"
                      />
                      <line
                        className="svg-state-4"
                        x1="420"
                        y1="118"
                        x2="420"
                        y2="176"
                      />
                      <line
                        className="svg-state-4"
                        x1="32"
                        y1="372"
                        x2="528"
                        y2="372"
                      />
                    </g>

                    {/* Desktop Technical Annotations (hidden on narrow mobile widths) */}
                    <g className="svg-label-el">
                      <text
                        x="48"
                        y="84"
                        className="services-overview__svg-label services-overview__svg-label--accent"
                      >
                        EL +14.40 / ROOF DATUM
                      </text>
                      <text
                        x="388"
                        y="84"
                        className="services-overview__svg-label"
                      >
                        SPAN 32.0M CANTILEVER
                      </text>
                      <text
                        x="64"
                        y="404"
                        className="services-overview__svg-label"
                      >
                        A
                      </text>
                      <text
                        x="164"
                        y="404"
                        className="services-overview__svg-label"
                      >
                        B
                      </text>
                      <text
                        x="276"
                        y="404"
                        className="services-overview__svg-label services-overview__svg-label--accent"
                      >
                        C
                      </text>
                      <text
                        x="388"
                        y="404"
                        className="services-overview__svg-label"
                      >
                        D
                      </text>
                      <text
                        x="488"
                        y="404"
                        className="services-overview__svg-label"
                      >
                        E
                      </text>
                      <text
                        x="36"
                        y="436"
                        className="services-overview__svg-label"
                      >
                        CONCEPTUAL ARCHITECTURAL STUDY — NOT AN ENGINEERING SPECIFICATION
                      </text>
                    </g>
                  </svg>
                </div>

                <figcaption className="services-overview__figcaption">
                  <div className="services-overview__caption-row">
                    <span>FIG 02.01 / CAPABILITY STUDY</span>
                    <span className="services-overview__caption-tag">
                      CONCEPTUAL / ARCHITECTURAL
                    </span>
                  </div>
                  <p className="services-overview__caption-note">
                    Conceptual structural diagram illustrating integrated
                    construction disciplines — illustrative only.
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
