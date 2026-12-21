import { useLayoutEffect, useRef, useState } from 'react';
import {
  gsap,
  MOTION,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '@/utils/gsap';
import { MethodologyAxonometricSvg } from './MethodologyAxonometricSvg';
import './ServicesMethodology.css';

interface MethodologyStage {
  index: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
}

// Proposed prototype methodology content — confirm final copy with business owner.
const METHODOLOGY_STAGES: readonly MethodologyStage[] = [
  {
    index: '01',
    shortLabel: 'DISCOVERY',
    eyebrow: 'ESTABLISHING INTENT',
    title: 'Discovery & Understanding',
    description:
      'Understanding project requirements, architectural intent, site context, and the considerations that inform subsequent construction decisions.',
  },
  {
    index: '02',
    shortLabel: 'FOUNDATION',
    eyebrow: 'PREPARING THE FOUNDATION',
    title: 'Planning & Preparation',
    description:
      'Organizing construction activities, resources, technical requirements, and execution sequences before work progresses.',
  },
  {
    index: '03',
    shortLabel: 'EXECUTION',
    eyebrow: 'TRANSLATING INTENT INTO FORM',
    title: 'Structural Execution',
    description:
      'Progressively translating architectural intent into built form through coordinated construction activities and considered execution.',
  },
  {
    index: '04',
    shortLabel: 'FINISHING',
    eyebrow: 'REFINING THE DETAILS',
    title: 'Quality & Finishing',
    description:
      'Maintaining attention to workmanship, material interfaces, construction details, and consistency throughout the finishing stages.',
  },
  {
    index: '05',
    shortLabel: 'COMPLETION',
    eyebrow: 'CONSIDERED THROUGH COMPLETION',
    title: 'Completion & Handover',
    description:
      'Coordinating final review, completion activities, and the transition toward project handover.',
  },
];

type MethodologyMode =
  | 'sticky-desktop'
  | 'non-sticky-desktop'
  | 'mobile'
  | 'reduced-motion';

type EntranceStatus = 'idle' | 'running' | 'completed';

const DESKTOP_QUERY = '(min-width: 901px)';
const STICKY_ELIGIBLE_QUERY =
  '(min-width: 901px) and (hover: hover) and (pointer: fine)';
const NEUTRAL_STAGE_LABEL = 'INTEGRATED CONSTRUCTION SEQUENCE';

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

interface StageBoundaries {
  b0: number;
  b1: number;
  b2: number;
  b3: number;
  b4: number;
}

function computeStageBoundaries(
  listEl: HTMLElement,
  items: HTMLElement[],
): StageBoundaries {
  const vh = window.innerHeight || 900;
  const listRect = listEl.getBoundingClientRect();
  const scrollY = window.scrollY;
  const listTop = listRect.top + scrollY;
  const listBottom = listRect.bottom + scrollY;

  const scrollStart = listTop - 0.78 * vh;
  const scrollEnd = listBottom - 0.62 * vh;
  const totalDistance = Math.max(1, scrollEnd - scrollStart);

  const raw = items.map((item) => {
    const itemTop = item.getBoundingClientRect().top + scrollY;
    const triggerScroll = itemTop - 0.68 * vh;
    return clamp((triggerScroll - scrollStart) / totalDistance, 0.04, 0.9);
  });

  // Preserve measured positions while enforcing strictly increasing stage order
  const minSep = 0.06;
  const b0 = clamp(raw[0] ?? 0.05, 0.03, 0.14);
  const b1 = Math.min(0.82, Math.max(raw[1] ?? b0 + 0.18, b0 + minSep));
  const b2 = Math.min(0.86, Math.max(raw[2] ?? b1 + 0.18, b1 + minSep));
  const b3 = Math.min(0.9, Math.max(raw[3] ?? b2 + 0.18, b2 + minSep));
  const b4 = Math.min(0.93, Math.max(raw[4] ?? b3 + 0.18, b3 + minSep));

  return { b0, b1, b2, b3, b4 };
}

function prepareSvgStrokes(elements: SVGGeometryElement[]): number[] {
  return elements.map((el) => {
    let length = 160;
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

export function ServicesMethodology() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualColRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const listColRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const stageLabelRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<MethodologyMode>(() => {
    if (typeof window === 'undefined') return 'mobile';
    if (prefersReducedMotion()) return 'reduced-motion';
    return window.matchMedia(DESKTOP_QUERY).matches
      ? 'non-sticky-desktop'
      : 'mobile';
  });
  const [layoutEpoch, setLayoutEpoch] = useState(0);

  const modeRef = useRef<MethodologyMode>(mode);
  modeRef.current = mode;

  const lifecycleRef = useRef<{
    header: EntranceStatus;
    stages: EntranceStatus[];
    oneTimeSvg: EntranceStatus;
  }>({
    header: 'idle',
    stages: ['idle', 'idle', 'idle', 'idle', 'idle'],
    oneTimeSvg: 'idle',
  });

  // Evaluate sticky eligibility, exact sticky offset, and presentation mode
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
        section.dataset.methodologyMode = 'reduced-motion';
        section.style.removeProperty('--methodology-sticky-top');
        if (modeRef.current !== 'reduced-motion') {
          modeRef.current = 'reduced-motion';
          setMode('reduced-motion');
        }
        return;
      }

      if (!window.matchMedia(DESKTOP_QUERY).matches) {
        section.dataset.sticky = 'false';
        section.dataset.methodologyMode = 'mobile';
        section.style.removeProperty('--methodology-sticky-top');
        if (modeRef.current !== 'mobile') {
          modeRef.current = 'mobile';
          setMode('mobile');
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
        '--methodology-sticky-top',
        `${resolvedStickyTop}px`,
      );

      const bottomClearance = 24;
      const figureHeight = figure.getBoundingClientRect().height;
      const listHeight = listCol.getBoundingClientRect().height;
      const visualColHeight = visualCol.getBoundingClientRect().height;
      const availableClearance = window.innerHeight - resolvedStickyTop - bottomClearance;

      const figureFits = figureHeight <= availableClearance;
      const availableTravel =
        Math.max(visualColHeight, listHeight) - figureHeight;
      const hasMeaningfulTravel = availableTravel >= 80;
      const stickyEligible =
        pointerEligible && figureFits && hasMeaningfulTravel;

      const nextMode: MethodologyMode = stickyEligible
        ? 'sticky-desktop'
        : 'non-sticky-desktop';

      section.dataset.sticky = stickyEligible ? 'true' : 'false';
      section.dataset.methodologyMode = nextMode;
      section.dataset.stickyMetrics = JSON.stringify({
        headerHeight: Math.round(headerHeight),
        resolvedStickyTop,
        figureHeight: Math.round(figureHeight),
        availableClearance: Math.round(availableClearance),
        listHeight: Math.round(listHeight),
        visualColHeight: Math.round(visualColHeight),
        availableTravel: Math.round(availableTravel),
      });

      if (modeRef.current !== nextMode) {
        modeRef.current = nextMode;
        setMode(nextMode);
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
      const progressEl = progressRef.current;
      if (!section || !listEl || !svgEl || !figureEl || !progressEl) return;

      const items = gsap.utils.toArray<HTMLElement>(
        '.services-methodology__item',
        listEl,
      );
      const segments = gsap.utils.toArray<HTMLElement>(
        '.services-methodology__segment',
        progressEl,
      );
      const guideClipRect = svgEl.querySelector<SVGRectElement>(
        '.meth-guide-clip-rect',
      );
      const boundaryClipRect = svgEl.querySelector<SVGRectElement>(
        '.meth-boundary-clip-rect',
      );
      const layers = [0, 1, 2, 3, 4, 5].map((i) =>
        svgEl.querySelector<SVGGElement>(`.meth-layer-${i}`),
      );
      const strokeGroups = [1, 2, 3, 4, 5].map((i) =>
        gsap.utils.toArray<SVGGeometryElement>(`.meth-stroke-${i}`, svgEl),
      );
      const fillPolys2 = gsap.utils.toArray<SVGPolygonElement>('.meth-fill-2', svgEl);
      const fillPolys3 = gsap.utils.toArray<SVGPolygonElement>('.meth-fill-3', svgEl);
      const fillPolys5 = gsap.utils.toArray<SVGPolygonElement>('.meth-fill-5', svgEl);
      const allFillPolys = [...fillPolys2, ...fillPolys3, ...fillPolys5];
      const nodes = gsap.utils.toArray<SVGElement>('.meth-node', svgEl);
      const allStrokes = strokeGroups.flat();

      const restoreFullSvgDefaults = () => {
        clearSvgStrokes(allStrokes);
        gsap.set(
          [...layers.filter(Boolean), ...nodes] as Element[],
          { clearProps: 'opacity,visibility,transform' },
        );
        gsap.set(allFillPolys, { clearProps: 'fillOpacity' });
        if (guideClipRect) {
          guideClipRect.setAttribute('height', '426');
        }
        if (boundaryClipRect) {
          boundaryClipRect.setAttribute('width', '568');
        }
      };

      const headerTargets = gsap.utils.toArray<HTMLElement>(
        '.services-methodology__meta-item, .services-methodology__divider, .services-methodology__eyebrow, .services-methodology__headline-inner, .services-methodology__subtext',
        section,
      );

      const resolveHeaderToFinal = () => {
        gsap.set(headerTargets, { clearProps: 'transform,opacity' });
        lifecycleRef.current.header = 'completed';
      };

      const resolveStageToFinal = (item: HTMLElement, idx: number) => {
        const targets = item.querySelectorAll(
          '.services-methodology__item-rule, .services-methodology__item-meta, .services-methodology__item-title-inner, .services-methodology__item-desc',
        );
        gsap.set(targets, { clearProps: 'transform,opacity' });
        lifecycleRef.current.stages[idx] = 'completed';
      };

      const setScrollActiveStage = (activeIdx: number) => {
        const clampedIdx = clamp(activeIdx, 0, METHODOLOGY_STAGES.length - 1);
        const stg = METHODOLOGY_STAGES[clampedIdx];
        section.dataset.activeStage = stg.index;
        items.forEach((item, idx) => {
          item.dataset.active = idx === clampedIdx ? 'true' : 'false';
        });
        segments.forEach((seg, idx) => {
          if (idx < clampedIdx) seg.dataset.state = 'done';
          else if (idx === clampedIdx) seg.dataset.state = 'active';
          else seg.dataset.state = 'pending';
        });
        if (stageLabelRef.current) {
          stageLabelRef.current.textContent = `STAGE ${stg.index} / 05 — ${stg.shortLabel}`;
        }
      };

      const setNeutralSequenceState = () => {
        section.dataset.activeStage = 'all';
        items.forEach((item) => {
          item.dataset.active = 'false';
        });
        segments.forEach((seg) => {
          seg.dataset.state = 'complete';
        });
        if (stageLabelRef.current) {
          stageLabelRef.current.textContent = NEUTRAL_STAGE_LABEL;
        }
      };

      // Reduced motion: immediate static final state
      if (mode === 'reduced-motion') {
        resolveHeaderToFinal();
        items.forEach((item, idx) => resolveStageToFinal(item, idx));
        lifecycleRef.current.oneTimeSvg = 'completed';
        restoreFullSvgDefaults();
        setNeutralSequenceState();
        return;
      }

      const activeTimelines: gsap.core.Timeline[] = [];
      const runningCleanups: Array<() => void> = [];

      // 1. Section Header Entrance (idle -> running -> completed)
      if (lifecycleRef.current.header === 'completed') {
        resolveHeaderToFinal();
      } else {
        const headerTl = gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            scrollTrigger: {
              trigger: '.services-methodology__header',
              start: 'top 84%',
              once: true,
              onEnter: () => {
                if (lifecycleRef.current.header === 'idle') {
                  lifecycleRef.current.header = 'running';
                }
              },
            },
            onComplete: () => {
              lifecycleRef.current.header = 'completed';
            },
          })
          .from('.services-methodology__meta-item', {
            y: 12,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          })
          .from(
            '.services-methodology__divider',
            {
              scaleX: 0,
              duration: 0.9,
              clearProps: 'transform',
            },
            0.08,
          )
          .from(
            '.services-methodology__eyebrow',
            {
              y: 12,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            },
            0.14,
          )
          .from(
            '.services-methodology__headline-inner',
            {
              yPercent: 105,
              duration: 0.95,
              stagger: 0.14,
              clearProps: 'transform',
            },
            0.2,
          )
          .from(
            '.services-methodology__subtext',
            {
              y: 14,
              opacity: 0,
              duration: 0.7,
              clearProps: 'transform,opacity',
            },
            0.38,
          );

        activeTimelines.push(headerTl);
        runningCleanups.push(() => {
          if (lifecycleRef.current.header === 'running') {
            headerTl.kill();
            resolveHeaderToFinal();
          }
        });
      }

      // 2. Five Methodology Stage Entrances (idle -> running -> completed)
      items.forEach((item, idx) => {
        if (lifecycleRef.current.stages[idx] === 'completed') {
          resolveStageToFinal(item, idx);
          return;
        }
        const rule = item.querySelector('.services-methodology__item-rule');
        const meta = item.querySelector('.services-methodology__item-meta');
        const titleInner = item.querySelector(
          '.services-methodology__item-title-inner',
        );
        const desc = item.querySelector('.services-methodology__item-desc');

        const stageTl = gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            scrollTrigger: {
              trigger: item,
              start: 'top 86%',
              once: true,
              onEnter: () => {
                if (lifecycleRef.current.stages[idx] === 'idle') {
                  lifecycleRef.current.stages[idx] = 'running';
                }
              },
            },
            onComplete: () => {
              lifecycleRef.current.stages[idx] = 'completed';
            },
          })
          .from(rule, {
            scaleX: 0,
            duration: 0.7,
            clearProps: 'transform',
          })
          .from(
            meta,
            {
              y: 10,
              opacity: 0,
              duration: 0.45,
              clearProps: 'transform,opacity',
            },
            0.06,
          )
          .from(
            titleInner,
            {
              yPercent: 105,
              duration: 0.75,
              clearProps: 'transform',
            },
            0.12,
          )
          .from(
            desc,
            {
              y: 12,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.22,
          );

        activeTimelines.push(stageTl);
        runningCleanups.push(() => {
          if (lifecycleRef.current.stages[idx] === 'running') {
            stageTl.kill();
            resolveStageToFinal(item, idx);
          }
        });
      });

      // 3. Isometric Architectural Construction Sequence
      if (mode === 'sticky-desktop') {
        prepareSvgStrokes(allStrokes);
        gsap.set(layers.filter(Boolean) as Element[], { autoAlpha: 0 });
        gsap.set(allFillPolys, { fillOpacity: 0 });
        gsap.set(nodes, { opacity: 0 });
        if (guideClipRect) guideClipRect.setAttribute('height', '0');
        if (boundaryClipRect) boundaryClipRect.setAttribute('width', '0');
        setScrollActiveStage(0);

        const boundaries = computeStageBoundaries(listEl, items);
        section.dataset.boundaries = JSON.stringify({
          b0: Number(boundaries.b0.toFixed(3)),
          b1: Number(boundaries.b1.toFixed(3)),
          b2: Number(boundaries.b2.toFixed(3)),
          b3: Number(boundaries.b3.toFixed(3)),
          b4: Number(boundaries.b4.toFixed(3)),
        });

        let lastActiveIdx = -1;

        const svgTl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: listEl,
            start: 'top 78%',
            end: 'bottom 62%',
            scrub: 0.15,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const p = svgTl.progress();
            let nextIdx = 0;
            if (p >= boundaries.b4) nextIdx = 4;
            else if (p >= boundaries.b3) nextIdx = 3;
            else if (p >= boundaries.b2) nextIdx = 2;
            else if (p >= boundaries.b1) nextIdx = 1;

            if (nextIdx !== lastActiveIdx) {
              lastActiveIdx = nextIdx;
              setScrollActiveStage(nextIdx);
            }
          },
        });

        const s0Span = Math.max(0.03, boundaries.b0);
        const s1Span = Math.max(0.06, boundaries.b1 - boundaries.b0);
        const s2Span = Math.max(0.06, boundaries.b2 - boundaries.b1);
        const s3Span = Math.max(0.06, boundaries.b3 - boundaries.b2);
        const s4Span = Math.max(0.06, boundaries.b4 - boundaries.b3);
        const s5Span = Math.max(0.06, 1 - boundaries.b4);

        // Layer 00: Architectural Guides via clipPath height (0 -> b0)
        if (layers[0]) {
          svgTl.to(layers[0], { autoAlpha: 1, duration: 0.005 }, 0);
        }
        if (guideClipRect) {
          svgTl.to(guideClipRect, { attr: { height: 426 }, duration: s0Span }, 0);
        }

        // Layer 01: Discovery — Site Boundary clipPath + Footprint (b0 -> b1)
        if (layers[1]) {
          svgTl.to(layers[1], { autoAlpha: 1, duration: 0.005 }, boundaries.b0);
        }
        if (boundaryClipRect) {
          svgTl.to(
            boundaryClipRect,
            { attr: { width: 568 }, duration: s1Span * 0.55 },
            boundaries.b0,
          );
        }
        addBoundedStrokeStage(svgTl, strokeGroups[0], boundaries.b0, s1Span, 0.28);

        // Layer 02: Foundation — Plinth outlines + independent fill (b1 -> b2)
        if (layers[2]) {
          svgTl.to(layers[2], { autoAlpha: 1, duration: 0.005 }, boundaries.b1);
        }
        addBoundedStrokeStage(
          svgTl,
          strokeGroups[1],
          boundaries.b1,
          s2Span * 0.85,
          0.28,
        );
        if (fillPolys2.length > 0) {
          svgTl.to(
            fillPolys2,
            { fillOpacity: 1, duration: s2Span * 0.22 },
            boundaries.b1 + s2Span * 0.72,
          );
        }

        // Layer 03: Structure — Columns, Slab outlines + independent fill (b2 -> b3)
        if (layers[3]) {
          svgTl.to(layers[3], { autoAlpha: 1, duration: 0.005 }, boundaries.b2);
        }
        addBoundedStrokeStage(
          svgTl,
          strokeGroups[2],
          boundaries.b2,
          s3Span * 0.85,
          0.3,
        );
        if (fillPolys3.length > 0) {
          svgTl.to(
            fillPolys3,
            { fillOpacity: 1, duration: s3Span * 0.22 },
            boundaries.b2 + s3Span * 0.72,
          );
        }

        // Layer 04: Envelope & Finishing — Core & Facade Mullions (b3 -> b4)
        if (layers[4]) {
          svgTl.to(layers[4], { autoAlpha: 1, duration: 0.005 }, boundaries.b3);
        }
        addBoundedStrokeStage(svgTl, strokeGroups[3], boundaries.b3, s4Span, 0.28);

        // Layer 05: Completion — Roof outlines, independent fills & nodes strictly within b4 -> 1.000
        if (layers[5]) {
          svgTl.to(layers[5], { autoAlpha: 1, duration: 0.005 }, boundaries.b4);
        }
        addBoundedStrokeStage(
          svgTl,
          strokeGroups[4],
          boundaries.b4,
          s5Span * 0.74,
          0.24,
        );
        if (fillPolys5.length > 0) {
          svgTl.to(
            fillPolys5,
            { fillOpacity: 1, duration: s5Span * 0.2 },
            boundaries.b4 + s5Span * 0.68,
          );
        }
        if (nodes.length > 0) {
          const nodeStart = boundaries.b4 + s5Span * 0.76;
          const nodeSpan = s5Span * 0.24;
          const nodeStagger =
            nodes.length > 1 ? (nodeSpan * 0.4) / (nodes.length - 1) : 0;
          const nodeDur = Math.max(0.01, nodeSpan - nodeStagger * (nodes.length - 1));
          svgTl.to(
            nodes,
            { opacity: 1, duration: nodeDur, stagger: nodeStagger },
            nodeStart,
          );
        }

        section.dataset.timelineDuration = svgTl.totalDuration().toFixed(3);
        activeTimelines.push(svgTl);
      } else {
        // Mobile, Tablet & Non-Sticky Desktop: Concise ~1.4s one-time assembly reveal
        setNeutralSequenceState();
        if (lifecycleRef.current.oneTimeSvg === 'completed') {
          restoreFullSvgDefaults();
        } else {
          prepareSvgStrokes(allStrokes);
          gsap.set(layers.filter(Boolean) as Element[], { autoAlpha: 0 });
          gsap.set(allFillPolys, { fillOpacity: 0 });
          gsap.set(nodes, { opacity: 0 });
          if (guideClipRect) guideClipRect.setAttribute('height', '0');
          if (boundaryClipRect) boundaryClipRect.setAttribute('width', '0');

          const oneTimeTl = gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: figureEl,
                start: 'top 84%',
                once: true,
                onEnter: () => {
                  if (lifecycleRef.current.oneTimeSvg === 'idle') {
                    lifecycleRef.current.oneTimeSvg = 'running';
                  }
                },
              },
              onComplete: () => {
                lifecycleRef.current.oneTimeSvg = 'completed';
              },
            });

          if (layers[0]) oneTimeTl.to(layers[0], { autoAlpha: 1, duration: 0.01 }, 0);
          if (guideClipRect) {
            oneTimeTl.to(guideClipRect, { attr: { height: 426 }, duration: 0.4 }, 0);
          }

          if (layers[1]) oneTimeTl.to(layers[1], { autoAlpha: 1, duration: 0.01 }, 0.12);
          if (boundaryClipRect) {
            oneTimeTl.to(boundaryClipRect, { attr: { width: 568 }, duration: 0.4 }, 0.12);
          }
          oneTimeTl.to(strokeGroups[0], { strokeDashoffset: 0, duration: 0.42, stagger: 0.02 }, 0.14);

          if (layers[2]) oneTimeTl.to(layers[2], { autoAlpha: 1, duration: 0.01 }, 0.28);
          oneTimeTl.to(strokeGroups[1], { strokeDashoffset: 0, duration: 0.45, stagger: 0.02 }, 0.28);
          oneTimeTl.to(fillPolys2, { fillOpacity: 1, duration: 0.25 }, 0.55);

          if (layers[3]) oneTimeTl.to(layers[3], { autoAlpha: 1, duration: 0.01 }, 0.46);
          oneTimeTl.to(strokeGroups[2], { strokeDashoffset: 0, duration: 0.5, stagger: 0.02 }, 0.46);
          oneTimeTl.to(fillPolys3, { fillOpacity: 1, duration: 0.25 }, 0.78);

          if (layers[4]) oneTimeTl.to(layers[4], { autoAlpha: 1, duration: 0.01 }, 0.68);
          oneTimeTl.to(strokeGroups[3], { strokeDashoffset: 0, duration: 0.48, stagger: 0.02 }, 0.68);

          if (layers[5]) oneTimeTl.to(layers[5], { autoAlpha: 1, duration: 0.01 }, 0.88);
          oneTimeTl.to(strokeGroups[4], { strokeDashoffset: 0, duration: 0.48, stagger: 0.02 }, 0.88);
          oneTimeTl.to(fillPolys5, { fillOpacity: 1, duration: 0.24 }, 1.15);
          oneTimeTl.to(nodes, { opacity: 1, duration: 0.28, stagger: 0.03 }, 1.12);

          section.dataset.timelineDuration = oneTimeTl
            .totalDuration()
            .toFixed(3);
          activeTimelines.push(oneTimeTl);
          runningCleanups.push(() => {
            if (lifecycleRef.current.oneTimeSvg === 'running') {
              oneTimeTl.kill();
              restoreFullSvgDefaults();
              lifecycleRef.current.oneTimeSvg = 'completed';
            }
          });
        }
      }

      return () => {
        runningCleanups.forEach((fn) => fn());
        activeTimelines.forEach((tl) => tl.kill());
        activeTimelines.length = 0;
        restoreFullSvgDefaults();
      };
    },
    {
      scope: sectionRef,
      dependencies: [mode, layoutEpoch],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sectionRef}
      className="services-methodology"
      aria-labelledby="services-methodology-heading"
      data-sticky="false"
      data-methodology-mode={mode}
      data-active-stage="01"
    >
      <div className="container">
        {/* Section Metadata */}
        <header className="services-methodology__header">
          <div className="services-methodology__meta">
            <span className="services-methodology__meta-item services-methodology__meta-label">
              <span
                className="services-methodology__marker"
                aria-hidden="true"
              />
              <span>04 / OUR METHODOLOGY</span>
            </span>
            <span className="services-methodology__meta-item services-methodology__meta-tag">
              PROCESS / PRECISION
            </span>
          </div>
          <div className="services-methodology__divider" aria-hidden="true" />
        </header>

        {/* Section Introduction */}
        <div className="services-methodology__intro">
          <p className="services-methodology__eyebrow">FROM INTENT TO REALITY</p>
          <h2
            id="services-methodology-heading"
            className="services-methodology__headline"
          >
            <span className="services-methodology__headline-mask">
              <span className="services-methodology__headline-inner">
                Built with intention.
              </span>
            </span>
            <span className="services-methodology__headline-mask">
              <span className="services-methodology__headline-inner services-methodology__headline-accent">
                Every step matters.
              </span>
            </span>
          </h2>
          <p className="services-methodology__subtext">
            A considered construction process connects project understanding,
            thoughtful preparation, coordinated execution, and attention to the
            details that shape the finished environment.
          </p>
        </div>

        {/* Asymmetric Layout: Natural DOM order for Mobile (Visual -> 5 Stages),
            Desktop Grid Places Stages Left (42fr) & Sticky Visualization Right (58fr) */}
        <div className="services-methodology__grid">
          <div ref={visualColRef} className="services-methodology__visual-col">
            <div ref={stickyRef} className="services-methodology__sticky">
              <figure ref={figureRef} className="services-methodology__figure">
                <div className="services-methodology__stage-bar">
                  <span
                    ref={stageLabelRef}
                    className="services-methodology__stage-active"
                  >
                    {NEUTRAL_STAGE_LABEL}
                  </span>
                  <span>AXONOMETRIC STUDY</span>
                </div>

                <div className="services-methodology__svg-wrap">
                  <MethodologyAxonometricSvg svgRef={svgRef} />
                </div>

                {/* Five-Segment Architectural Progress Indicator */}
                <div
                  ref={progressRef}
                  className="services-methodology__progress"
                  aria-hidden="true"
                >
                  {METHODOLOGY_STAGES.map((stg) => (
                    <span
                      key={stg.index}
                      className="services-methodology__segment"
                      data-state="complete"
                    />
                  ))}
                </div>

                <figcaption className="services-methodology__figcaption">
                  <div className="services-methodology__caption-row">
                    <span>FIG 04.01 / CONSTRUCTION SEQUENCE</span>
                    <span className="services-methodology__caption-tag">
                      CONCEPTUAL / ISOMETRIC
                    </span>
                  </div>
                  <p className="services-methodology__caption-note">
                    CONCEPTUAL CONSTRUCTION SEQUENCE — NOT AN ENGINEERING
                    SPECIFICATION
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>

          <div ref={listColRef} className="services-methodology__list-col">
            <ol ref={listRef} className="services-methodology__list">
              {METHODOLOGY_STAGES.map((stage) => (
                <li
                  key={stage.index}
                  className="services-methodology__item"
                  data-active="false"
                >
                  <div
                    className="services-methodology__item-rule"
                    aria-hidden="true"
                  />
                  <p className="services-methodology__item-meta">
                    <span className="services-methodology__item-index">
                      {stage.index}
                    </span>
                    <span aria-hidden="true">—</span>
                    <span>{stage.eyebrow}</span>
                  </p>
                  <h3 className="services-methodology__item-title">
                    <span className="services-methodology__item-title-mask">
                      <span className="services-methodology__item-title-inner">
                        {stage.title}
                      </span>
                    </span>
                  </h3>
                  <p className="services-methodology__item-desc">
                    {stage.description}
                  </p>
                </li>
              ))}
            </ol>
            <div
              className="services-methodology__bottom-rule"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
