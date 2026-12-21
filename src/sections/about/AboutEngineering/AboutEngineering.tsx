import { useLayoutEffect, useRef, useState } from 'react';
import {
  gsap,
  MOTION,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '@/utils/gsap';
import './AboutEngineering.css';

interface EngineeringPrinciple {
  index: string;
  title: string;
  lead: string;
  description: string;
}

// Proposed prototype brand copy — confirm final copy with business.
const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    index: '01',
    title: 'Design Intelligence',
    lead: 'Every decision begins with intent.',
    description:
      'We approach construction with an understanding of architectural purpose, spatial relationships, and the practical requirements that shape a building.',
  },
  {
    index: '02',
    title: 'Structural Precision',
    lead: 'Discipline in every detail.',
    description:
      'From planning to execution, we value technical understanding, coordination, and precision in the elements that bring a structure together.',
  },
  {
    index: '03',
    title: 'Responsible Execution',
    lead: 'Considered from concept to completion.',
    description:
      'We believe thoughtful construction requires accountability, careful resource consideration, and respect for the people and environments affected by our work.',
  },
];

type AssemblyMode =
  | 'sticky-desktop'
  | 'non-sticky-desktop'
  | 'mobile'
  | 'reduced-motion';

const DESKTOP_QUERY = '(min-width: 961px)';
const STICKY_ELIGIBLE_QUERY =
  '(min-width: 961px) and (hover: hover) and (pointer: fine)';
const COMPACT_MOBILE_QUERY = '(max-width: 767.98px)';

const clampValue = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

interface StageBoundaries {
  b0: number;
  b1: number;
  b2: number;
}

function computePrincipleBoundaries(
  listEl: HTMLElement,
  items: HTMLElement[],
): StageBoundaries {
  const vh = window.innerHeight || 900;
  const listRect = listEl.getBoundingClientRect();
  const scrollY = window.scrollY;
  const listTop = listRect.top + scrollY;
  const listBottom = listRect.bottom + scrollY;

  const scrollStart = listTop - 0.8 * vh;
  const scrollEnd = listBottom - 0.68 * vh;
  const totalDistance = Math.max(1, scrollEnd - scrollStart);

  const normalized = items.map((item) => {
    const itemTop = item.getBoundingClientRect().top + scrollY;
    const triggerScroll = itemTop - 0.72 * vh;
    return (triggerScroll - scrollStart) / totalDistance;
  });

  const b0 = clampValue(normalized[0] ?? 0.14, 0.08, 0.24);
  const b1 = clampValue(
    Math.max(normalized[1] ?? 0.44, b0 + 0.2),
    0.28,
    0.58,
  );
  const b2 = clampValue(
    Math.max(normalized[2] ?? 0.74, b1 + 0.2),
    0.56,
    0.84,
  );

  return { b0, b1, b2 };
}

export function AboutEngineering() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const listColRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [assemblyMode, setAssemblyMode] = useState<AssemblyMode>(() => {
    if (typeof window === 'undefined') return 'mobile';
    if (prefersReducedMotion()) return 'reduced-motion';
    return window.matchMedia(DESKTOP_QUERY).matches
      ? 'non-sticky-desktop'
      : 'mobile';
  });

  const [isCompactMobile, setIsCompactMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(COMPACT_MOBILE_QUERY).matches;
  });

  const assemblyModeRef = useRef<AssemblyMode>(assemblyMode);
  assemblyModeRef.current = assemblyMode;

  const startedRef = useRef({
    header: false,
    intro: false,
    principles: [false, false, false],
    oneTimeSvg: false,
  });

  // Evaluate sticky eligibility and unify animation mode using resolved browser metrics
  useLayoutEffect(() => {
    let resizeTimer: number | undefined;
    let lastFigureH = 0;
    let lastListH = 0;

    const evaluateStickyAndMode = (shouldRefreshScrollTrigger = false) => {
      const section = sectionRef.current;
      const stickyEl = stickyRef.current;
      const figure = figureRef.current;
      const listCol = listColRef.current;
      if (!section || !stickyEl || !figure || !listCol) return;

      const compact = window.matchMedia(COMPACT_MOBILE_QUERY).matches;
      setIsCompactMobile((prev) => (prev !== compact ? compact : prev));

      if (prefersReducedMotion()) {
        section.dataset.sticky = 'false';
        section.dataset.assemblyMode = 'reduced-motion';
        if (assemblyModeRef.current !== 'reduced-motion') {
          assemblyModeRef.current = 'reduced-motion';
          setAssemblyMode('reduced-motion');
        }
        return;
      }

      const isDesktopWidth = window.matchMedia(DESKTOP_QUERY).matches;
      if (!isDesktopWidth) {
        section.dataset.sticky = 'false';
        section.dataset.assemblyMode = 'mobile';
        if (assemblyModeRef.current !== 'mobile') {
          assemblyModeRef.current = 'mobile';
          setAssemblyMode('mobile');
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
      const computedStickyTop = parseFloat(getComputedStyle(stickyEl).top);
      const resolvedStickyTop = Number.isFinite(computedStickyTop)
        ? computedStickyTop
        : headerHeight + Math.min(40, Math.max(24, window.innerHeight * 0.03));

      const bottomClearance = 24;
      const figureHeight = figure.getBoundingClientRect().height;
      const listHeight = listCol.getBoundingClientRect().height;

      const figureFits =
        resolvedStickyTop + figureHeight + bottomClearance <=
        window.innerHeight;
      const hasMeaningfulTravel = listHeight - figureHeight >= 80;
      const stickyEligible =
        pointerEligible && figureFits && hasMeaningfulTravel;

      const nextMode: AssemblyMode = stickyEligible
        ? 'sticky-desktop'
        : 'non-sticky-desktop';

      section.dataset.sticky = stickyEligible ? 'true' : 'false';
      section.dataset.assemblyMode = nextMode;

      const modeChanged = assemblyModeRef.current !== nextMode;
      if (modeChanged) {
        assemblyModeRef.current = nextMode;
        setAssemblyMode(nextMode);
      } else if (shouldRefreshScrollTrigger) {
        ScrollTrigger.refresh();
      }
    };

    const scheduleEvaluation = (shouldRefresh = false) => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(
        () => evaluateStickyAndMode(shouldRefresh),
        120,
      );
    };

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const stickyMq = window.matchMedia(STICKY_ELIGIBLE_QUERY);
    const compactMq = window.matchMedia(COMPACT_MOBILE_QUERY);

    evaluateStickyAndMode(false);

    const onViewportChange = () => scheduleEvaluation(true);
    const onMediaChange = () => evaluateStickyAndMode(true);

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    reducedMq.addEventListener('change', onMediaChange);
    desktopMq.addEventListener('change', onMediaChange);
    stickyMq.addEventListener('change', onMediaChange);
    compactMq.addEventListener('change', onMediaChange);
    document.fonts?.ready
      .then(() => evaluateStickyAndMode(true))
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
        if (Math.abs(figH - lastFigureH) >= 2 || Math.abs(lstH - lastListH) >= 2) {
          lastFigureH = figH;
          lastListH = lstH;
          scheduleEvaluation(true);
        }
      });
      if (figureRef.current) resizeObserver.observe(figureRef.current);
      if (listColRef.current) resizeObserver.observe(listColRef.current);
    }

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      reducedMq.removeEventListener('change', onMediaChange);
      desktopMq.removeEventListener('change', onMediaChange);
      stickyMq.removeEventListener('change', onMediaChange);
      compactMq.removeEventListener('change', onMediaChange);
      resizeObserver?.disconnect();
    };
  }, []);

  // Editorial entrances (independent of sticky/non-sticky SVG mode switches)
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      if (prefersReducedMotion()) {
        startedRef.current.header = true;
        startedRef.current.intro = true;
        startedRef.current.principles = [true, true, true];
        return;
      }

      if (!startedRef.current.header) {
        gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            onStart: () => {
              startedRef.current.header = true;
            },
            scrollTrigger: {
              trigger: '.about-engineering__header',
              start: 'top 86%',
              once: true,
            },
          })
          .from('.about-engineering__meta-item', {
            y: 12,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          })
          .from(
            '.about-engineering__divider',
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
              trigger: '.about-engineering__intro',
              start: 'top 84%',
              once: true,
            },
          })
          .from('.about-engineering__headline-inner', {
            yPercent: 105,
            duration: 0.85,
            stagger: 0.14,
            clearProps: 'transform',
          })
          .from(
            '.about-engineering__subtext',
            {
              y: 14,
              opacity: 0,
              duration: 0.6,
              clearProps: 'transform,opacity',
            },
            0.24,
          );
      }

      const principleItems = gsap.utils.toArray<HTMLElement>(
        '.about-engineering__item',
        section,
      );
      principleItems.forEach((item, idx) => {
        if (startedRef.current.principles[idx]) return;
        const rule = item.querySelector('.about-engineering__item-rule');
        const indexEl = item.querySelector('.about-engineering__item-index');
        const titleEl = item.querySelector('.about-engineering__item-title');
        const leadEl = item.querySelector('.about-engineering__item-lead');
        const descEl = item.querySelector('.about-engineering__item-desc');

        gsap
          .timeline({
            defaults: { ease: MOTION.ease.architectural },
            onStart: () => {
              startedRef.current.principles[idx] = true;
            },
            scrollTrigger: {
              trigger: item,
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
            [indexEl, titleEl, leadEl, descEl],
            {
              y: 14,
              opacity: 0,
              duration: 0.6,
              stagger: 0.06,
              clearProps: 'transform,opacity',
            },
            0.1,
          );
      });
    },
    {
      scope: sectionRef,
      dependencies: [assemblyMode === 'reduced-motion'],
      revertOnUpdate: true,
    },
  );

  // Structural SVG Assembly synchronized with unified assemblyMode
  useGSAP(
    () => {
      const section = sectionRef.current;
      const svgEl = svgRef.current;
      const listEl = listRef.current;
      if (!section || !svgEl || !listEl) return;

      const guides = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="guide"]',
      );
      const foundationOutline = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="foundation-outline"]',
      );
      const foundationPlane = svgEl.querySelectorAll<SVGElement>(
        '[data-eng-stage="foundation-plane"]',
      );
      const columns = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="column"]',
      );
      const beams = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="beam"]',
      );
      const slabs = svgEl.querySelectorAll<SVGElement>(
        '[data-eng-stage="slab"]',
      );
      const bracing = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="bracing"]',
      );
      const roof = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="roof"]',
      );
      const nodes = svgEl.querySelectorAll<SVGElement>(
        '[data-eng-stage="node"]',
      );
      const annotations = svgEl.querySelectorAll<SVGGeometryElement>(
        '[data-eng-stage="annotation"]',
      );

      const strokeGroups = [
        foundationOutline,
        columns,
        beams,
        bracing,
        roof,
        annotations,
      ];

      const clearSvgInlineStyles = () => {
        strokeGroups.forEach((list) =>
          gsap.set(list, { clearProps: 'strokeDasharray,strokeDashoffset' }),
        );
        gsap.set([guides, foundationPlane, slabs, nodes], {
          clearProps: 'opacity,transform',
        });
      };

      if (assemblyMode === 'reduced-motion') {
        startedRef.current.oneTimeSvg = true;
        clearSvgInlineStyles();
        section.dataset.stageBoundaries = 'static';
        return;
      }

      if (
        (assemblyMode === 'non-sticky-desktop' || assemblyMode === 'mobile') &&
        startedRef.current.oneTimeSvg
      ) {
        clearSvgInlineStyles();
        return;
      }

      const prepareStrokes = (elements: NodeListOf<SVGGeometryElement>) => {
        elements.forEach((el) => {
          const len = Math.ceil(el.getTotalLength());
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        });
      };

      prepareStrokes(foundationOutline);
      prepareStrokes(columns);
      prepareStrokes(beams);
      prepareStrokes(bracing);
      prepareStrokes(roof);
      prepareStrokes(annotations);

      gsap.set(guides, { opacity: 0 });
      gsap.set(foundationPlane, { opacity: 0, y: 8 });
      gsap.set(slabs, { opacity: 0, y: -10 });
      gsap.set(nodes, {
        opacity: 0,
        scale: 0.4,
        transformOrigin: 'center center',
      });

      if (assemblyMode === 'sticky-desktop') {
        const principleItems = gsap.utils.toArray<HTMLElement>(
          '.about-engineering__item',
          section,
        );
        const { b0, b1, b2 } = computePrincipleBoundaries(
          listEl,
          principleItems,
        );
        section.dataset.stageBoundaries = `0.000,${b0.toFixed(3)},${b1.toFixed(3)},${b2.toFixed(3)},1.000`;

        const dA = b0;
        const dB = b1 - b0;
        const dC = b2 - b1;
        const dD = 1 - b2;

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: listEl,
            start: 'top 80%',
            end: 'bottom 68%',
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        // Stage A: Framework (0 -> b0, synced with Principle 01 arrival)
        tl.addLabel('stageA', 0)
          .to(
            guides,
            { opacity: 1, duration: dA * 0.6, stagger: (dA * 0.25) / 6 },
            'stageA',
          )
          .to(
            foundationOutline,
            { strokeDashoffset: 0, duration: dA * 0.75 },
            `stageA+=${(dA * 0.25).toFixed(4)}`,
          )
          // Stage B: Design Intelligence (b0 -> b1, synced with Principle 01 -> 02)
          .addLabel('stageB', b0)
          .to(
            foundationPlane,
            { opacity: 1, y: 0, duration: dB * 0.45 },
            'stageB',
          )
          .to(
            columns,
            { strokeDashoffset: 0, duration: dB * 0.65, stagger: (dB * 0.2) / 6 },
            `stageB+=${(dB * 0.15).toFixed(4)}`,
          )
          // Stage C: Structural Precision (b1 -> b2, synced with Principle 02 -> 03)
          .addLabel('stageC', b1)
          .to(
            beams,
            { strokeDashoffset: 0, duration: dC * 0.5, stagger: (dC * 0.12) / 3 },
            'stageC',
          )
          .to(
            slabs,
            { opacity: 1, y: 0, duration: dC * 0.4, stagger: dC * 0.12 },
            `stageC+=${(dC * 0.2).toFixed(4)}`,
          )
          .to(
            bracing,
            { strokeDashoffset: 0, duration: dC * 0.45, stagger: (dC * 0.15) / 4 },
            `stageC+=${(dC * 0.4).toFixed(4)}`,
          )
          // Stage D: Responsible Execution (b2 -> 1.0, synced with Principle 03 before sticky release)
          .addLabel('stageD', b2)
          .to(
            roof,
            { strokeDashoffset: 0, duration: dD * 0.5, stagger: (dD * 0.12) / 3 },
            'stageD',
          )
          .to(
            nodes,
            { opacity: 1, scale: 1, duration: dD * 0.35, stagger: (dD * 0.18) / 8 },
            `stageD+=${(dD * 0.38).toFixed(4)}`,
          )
          .to(
            annotations,
            { strokeDashoffset: 0, duration: dD * 0.38, stagger: dD * 0.08 },
            `stageD+=${(dD * 0.54).toFixed(4)}`,
          );
      } else {
        // Non-sticky desktop or mobile/tablet: independent viewport-triggered assembly (~2.27s)
        section.dataset.stageBoundaries = 'one-time';
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          onStart: () => {
            startedRef.current.oneTimeSvg = true;
          },
          scrollTrigger: {
            trigger: svgEl,
            start: 'top 82%',
            once: true,
          },
        });

        tl.addLabel('stageA', 0)
          .to(guides, { opacity: 1, duration: 0.35, stagger: 0.03 }, 'stageA')
          .to(
            foundationOutline,
            { strokeDashoffset: 0, duration: 0.45 },
            'stageA+=0.1',
          )
          .addLabel('stageB', 0.5)
          .to(
            foundationPlane,
            { opacity: 1, y: 0, duration: 0.35 },
            'stageB',
          )
          .to(
            columns,
            { strokeDashoffset: 0, duration: 0.5, stagger: 0.04 },
            'stageB+=0.1',
          )
          .addLabel('stageC', 1.05)
          .to(
            beams,
            { strokeDashoffset: 0, duration: 0.45, stagger: 0.04 },
            'stageC',
          )
          .to(
            slabs,
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.1 },
            'stageC+=0.12',
          )
          .to(
            bracing,
            { strokeDashoffset: 0, duration: 0.4, stagger: 0.04 },
            'stageC+=0.2',
          )
          .addLabel('stageD', 1.6)
          .to(
            roof,
            { strokeDashoffset: 0, duration: 0.42, stagger: 0.04 },
            'stageD',
          )
          .to(
            nodes,
            { opacity: 1, scale: 1, duration: 0.3, stagger: 0.03 },
            'stageD+=0.16',
          )
          .to(
            annotations,
            { strokeDashoffset: 0, duration: 0.35, stagger: 0.05 },
            'stageD+=0.22',
          );

        section.dataset.oneTimeDuration = tl.totalDuration().toFixed(2);
      }

      return () => {
        clearSvgInlineStyles();
      };
    },
    { scope: sectionRef, dependencies: [assemblyMode], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      className="about-engineering"
      data-sticky="false"
      aria-labelledby="about-engineering-heading"
    >
      <div className="container">
        <div className="about-engineering__header">
          <div className="about-engineering__meta">
            <p className="about-engineering__meta-item about-engineering__meta-label">
              <span
                className="about-engineering__marker"
                aria-hidden="true"
              />
              <span>04 / ENGINEERING PHILOSOPHY</span>
            </p>
            <p className="about-engineering__meta-item about-engineering__meta-tag">
              THOUGHT / STRUCTURE / EXECUTION
            </p>
          </div>
          <div className="about-engineering__divider" aria-hidden="true" />
        </div>

        <div className="about-engineering__intro">
          <h2
            id="about-engineering-heading"
            className="about-engineering__headline"
          >
            <span className="about-engineering__headline-mask">
              <span className="about-engineering__headline-inner">
                Engineered with intent.
              </span>
            </span>
            <span className="about-engineering__headline-mask">
              <span className="about-engineering__headline-inner about-engineering__headline-accent">
                Built with conviction.
              </span>
            </span>
          </h2>
          <p className="about-engineering__subtext">
            We believe great construction begins long before the first
            foundation is laid — through thoughtful design, disciplined
            engineering, and an uncompromising attention to detail.
          </p>
        </div>

        <div className="about-engineering__grid">
          <div className="about-engineering__visual-col">
            <div ref={stickyRef} className="about-engineering__sticky">
              <figure ref={figureRef} className="about-engineering__figure">
                <div className="about-engineering__canvas">
                  <svg
                    ref={svgRef}
                    className="about-engineering__svg"
                    viewBox={isCompactMobile ? '40 22 560 436' : '0 0 640 480'}
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    {/* Stage A: Reference Isometric Grid & Construction Guides */}
                    <line
                      data-eng-stage="guide"
                      x1="60"
                      y1="320"
                      x2="580"
                      y2="320"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />
                    <line
                      data-eng-stage="guide"
                      x1="320"
                      y1="36"
                      x2="320"
                      y2="444"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />
                    <line
                      data-eng-stage="guide"
                      x1="120"
                      y1="330"
                      x2="320"
                      y2="420"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />
                    <line
                      data-eng-stage="guide"
                      x1="520"
                      y1="330"
                      x2="320"
                      y2="420"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />
                    <line
                      data-eng-stage="guide"
                      x1="140"
                      y1="320"
                      x2="140"
                      y2="130"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />
                    <line
                      data-eng-stage="guide"
                      x1="500"
                      y1="320"
                      x2="500"
                      y2="130"
                      className="eng-stroke-guide"
                      strokeDasharray="4 4"
                    />

                    {/* Stage A: Foundation Footprint Outline */}
                    <polygon
                      data-eng-stage="foundation-outline"
                      points="320,250 500,325 320,400 140,325"
                      className="eng-stroke-primary"
                    />

                    {/* Stage B: Foundation Plinth Plane */}
                    <polygon
                      data-eng-stage="foundation-plane"
                      points="320,250 500,325 320,400 140,325"
                      className="eng-fill-plane"
                    />

                    {/* Stage B: Six Vertical Structural Columns */}
                    <line
                      data-eng-stage="column"
                      x1="320"
                      y1="250"
                      x2="320"
                      y2="92"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="column"
                      x1="140"
                      y1="325"
                      x2="140"
                      y2="167"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="column"
                      x1="500"
                      y1="325"
                      x2="500"
                      y2="167"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="column"
                      x1="320"
                      y1="400"
                      x2="320"
                      y2="242"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="column"
                      x1="230"
                      y1="362"
                      x2="230"
                      y2="204"
                      className="eng-stroke-secondary"
                    />
                    <line
                      data-eng-stage="column"
                      x1="410"
                      y1="362"
                      x2="410"
                      y2="204"
                      className="eng-stroke-secondary"
                    />

                    {/* Stage C: Elevated Floor Slab Planes */}
                    <polygon
                      data-eng-stage="slab"
                      points="320,172 500,247 320,322 140,247"
                      className="eng-fill-slab"
                    />
                    <polygon
                      data-eng-stage="slab"
                      points="320,92 500,167 320,242 140,167"
                      className="eng-fill-slab"
                    />

                    {/* Stage C: Primary Horizontal Beams */}
                    <polygon
                      data-eng-stage="beam"
                      points="320,172 500,247 320,322 140,247"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="beam"
                      x1="230"
                      y1="210"
                      x2="410"
                      y2="285"
                      className="eng-stroke-secondary"
                    />
                    <line
                      data-eng-stage="beam"
                      x1="410"
                      y1="210"
                      x2="230"
                      y2="285"
                      className="eng-stroke-secondary"
                    />

                    {/* Stage C: Secondary Diagonal Bracing */}
                    <line
                      data-eng-stage="bracing"
                      x1="140"
                      y1="325"
                      x2="230"
                      y2="204"
                      className="eng-stroke-accent"
                    />
                    <line
                      data-eng-stage="bracing"
                      x1="500"
                      y1="325"
                      x2="410"
                      y2="204"
                      className="eng-stroke-accent"
                    />
                    <line
                      data-eng-stage="bracing"
                      x1="230"
                      y1="285"
                      x2="320"
                      y2="92"
                      className="eng-stroke-accent"
                    />
                    <line
                      data-eng-stage="bracing"
                      x1="410"
                      y1="285"
                      x2="320"
                      y2="92"
                      className="eng-stroke-accent"
                    />

                    {/* Stage D: Upper Roof Frame & Parapet */}
                    <polygon
                      data-eng-stage="roof"
                      points="320,92 500,167 320,242 140,167"
                      className="eng-stroke-primary"
                    />
                    <line
                      data-eng-stage="roof"
                      x1="230"
                      y1="130"
                      x2="410"
                      y2="205"
                      className="eng-stroke-secondary"
                    />
                    <line
                      data-eng-stage="roof"
                      x1="410"
                      y1="130"
                      x2="230"
                      y2="205"
                      className="eng-stroke-secondary"
                    />

                    {/* Stage D: Bronze Connection Nodes */}
                    <rect
                      data-eng-stage="node"
                      x="317"
                      y="89"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="137"
                      y="164"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="497"
                      y="164"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="317"
                      y="239"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="137"
                      y="322"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="497"
                      y="322"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="317"
                      y="397"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />
                    <rect
                      data-eng-stage="node"
                      x="317"
                      y="247"
                      width="6"
                      height="6"
                      className="eng-fill-node"
                    />

                    {/* Stage D: Architectural Elevation Callouts */}
                    <path
                      data-eng-stage="annotation"
                      d="M524 167H554V325H524"
                      className="eng-stroke-accent"
                    />
                    <path
                      data-eng-stage="annotation"
                      d="M116 167H86V325H116"
                      className="eng-stroke-accent"
                    />
                  </svg>
                </div>

                <figcaption className="about-engineering__caption">
                  <span>FIG 04.01 / STRUCTURAL STUDY</span>
                  <span className="about-engineering__caption-secondary">
                    AXONOMETRIC / CONCEPTUAL
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          <div ref={listColRef} className="about-engineering__list-col">
            <ol ref={listRef} className="about-engineering__list">
              {ENGINEERING_PRINCIPLES.map((item) => (
                <li key={item.index} className="about-engineering__item">
                  <div
                    className="about-engineering__item-rule"
                    aria-hidden="true"
                  />
                  <div className="about-engineering__item-body">
                    <span
                      className="about-engineering__item-index"
                      aria-hidden="true"
                    >
                      {item.index}
                    </span>
                    <h3 className="about-engineering__item-title">
                      {item.title}
                    </h3>
                    <p className="about-engineering__item-lead">{item.lead}</p>
                    <p className="about-engineering__item-desc">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="about-engineering__item-rule" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
