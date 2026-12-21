import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './AboutPrinciples.css';

interface CoreValue {
  index: string;
  title: string;
  description: string;
}

// Proposed brand-positioning values — confirm final copy with business.
const CORE_VALUES: readonly CoreValue[] = [
  {
    index: '01',
    title: 'Integrity',
    description:
      'We believe trust begins with honest communication, accountability, and respect for every commitment.',
  },
  {
    index: '02',
    title: 'Precision',
    description:
      'We approach every detail with technical understanding, care, and a commitment to thoughtful execution.',
  },
  {
    index: '03',
    title: 'Responsibility',
    description:
      'We consider the people, resources, and environments affected by the spaces we create.',
  },
  {
    index: '04',
    title: 'Progress',
    description:
      'We embrace continuous learning and thoughtful innovation to build better for tomorrow.',
  },
];

function animateSvgDrawing(svgEl: SVGSVGElement, onStartCallback: () => void) {
  const guides = svgEl.querySelectorAll<SVGGeometryElement>(
    '[data-svg-group="guide"]',
  );
  const primaries = svgEl.querySelectorAll<SVGGeometryElement>(
    '[data-svg-group="primary"]',
  );
  const secondaries = svgEl.querySelectorAll<SVGGeometryElement>(
    '[data-svg-group="secondary"]',
  );
  const accents = svgEl.querySelectorAll<SVGElement>(
    '[data-svg-group="accent"]',
  );

  const prepareSolidStrokes = (elements: NodeListOf<SVGGeometryElement>) => {
    elements.forEach((el) => {
      const len = Math.ceil(el.getTotalLength());
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    });
  };

  prepareSolidStrokes(primaries);
  prepareSolidStrokes(secondaries);

  const tl = gsap.timeline({
    defaults: { ease: MOTION.ease.architectural },
    onStart: onStartCallback,
    scrollTrigger: {
      trigger: svgEl,
      start: 'top 84%',
      once: true,
    },
  });

  tl.addLabel('guides', 0)
    .from(
      guides,
      {
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        clearProps: 'opacity',
      },
      'guides',
    )
    .addLabel('primary', 0.25)
    .to(
      primaries,
      {
        strokeDashoffset: 0,
        duration: 1,
        stagger: 0.09,
        clearProps: 'strokeDasharray,strokeDashoffset',
      },
      'primary',
    )
    .addLabel('secondary', 0.85)
    .to(
      secondaries,
      {
        strokeDashoffset: 0,
        duration: 0.8,
        stagger: 0.07,
        clearProps: 'strokeDasharray,strokeDashoffset',
      },
      'secondary',
    )
    .addLabel('accents', 1.55)
    .from(
      accents,
      {
        opacity: 0,
        scale: 0.6,
        transformOrigin: 'center center',
        duration: 0.45,
        stagger: 0.06,
        clearProps: 'opacity,transform',
      },
      'accents',
    );

  return tl;
}

export function AboutPrinciples() {
  const sectionRef = useRef<HTMLElement>(null);
  const startedRef = useRef({
    header: false,
    intro: false,
    pillarsRules: false,
    pillarsSep: false,
    visionSvg: false,
    visionCopy: false,
    missionSvg: false,
    missionCopy: false,
    valuesHeader: false,
    values: [false, false, false, false],
    closing: false,
  });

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
          const { isDesktop, reduceMotion } = context.conditions ?? {};

          if (reduceMotion) {
            startedRef.current = {
              header: true,
              intro: true,
              pillarsRules: true,
              pillarsSep: true,
              visionSvg: true,
              visionCopy: true,
              missionSvg: true,
              missionCopy: true,
              valuesHeader: true,
              values: [true, true, true, true],
              closing: true,
            };
            gsap.set('.about-principles__closing-text', {
              '--reveal-progress': '100%',
            });
            return;
          }

          // Area A: Metadata & divider
          if (!startedRef.current.header) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.header = true;
                },
                scrollTrigger: {
                  trigger: '.about-principles__header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-principles__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-principles__divider',
                {
                  scaleX: 0,
                  duration: 0.95,
                  clearProps: 'transform',
                },
                0.1,
              );
          }

          // Area A: Editorial headline & supporting copy
          if (!startedRef.current.intro) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.intro = true;
                },
                scrollTrigger: {
                  trigger: '.about-principles__intro',
                  start: 'top 84%',
                  once: true,
                },
              })
              .from('.about-principles__headline-inner', {
                yPercent: 105,
                duration: 0.85,
                stagger: 0.14,
                clearProps: 'transform',
              })
              .from(
                '.about-principles__subtext',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.6,
                  clearProps: 'transform,opacity',
                },
                0.24,
              );
          }

          // Area B: Shared structural horizontal rules
          if (!startedRef.current.pillarsRules) {
            gsap.from('.about-principles__pillars-rule', {
              scaleX: 0,
              duration: 0.95,
              stagger: 0.1,
              ease: MOTION.ease.architectural,
              clearProps: 'transform',
              onStart: () => {
                startedRef.current.pillarsRules = true;
              },
              scrollTrigger: {
                trigger: '.about-principles__pillars',
                start: 'top 84%',
                once: true,
              },
            });
          }

          // Area B: Responsive separator (vertical scaleY on desktop, horizontal scaleX on tablet/mobile)
          if (!startedRef.current.pillarsSep) {
            gsap.from('.about-principles__pillars-sep', {
              scaleY: isDesktop ? 0 : 1,
              scaleX: isDesktop ? 1 : 0,
              duration: 0.85,
              ease: MOTION.ease.architectural,
              clearProps: 'transform',
              onStart: () => {
                startedRef.current.pillarsSep = true;
              },
              scrollTrigger: {
                trigger: '.about-principles__pillars-sep',
                start: 'top 86%',
                once: true,
              },
            });
          }

          // Area B: Independent Vision illustration & copy
          const visionSvg = section.querySelector<SVGSVGElement>(
            '.about-principles__svg--vision',
          );
          if (visionSvg && !startedRef.current.visionSvg) {
            animateSvgDrawing(visionSvg, () => {
              startedRef.current.visionSvg = true;
            });
          }

          if (!startedRef.current.visionCopy) {
            gsap.from('.about-principles__pillar--vision .about-principles__pillar-copy', {
              y: 16,
              opacity: 0,
              duration: 0.65,
              ease: MOTION.ease.architectural,
              clearProps: 'transform,opacity',
              onStart: () => {
                startedRef.current.visionCopy = true;
              },
              scrollTrigger: {
                trigger: '.about-principles__pillar--vision',
                start: 'top 84%',
                once: true,
              },
            });
          }

          // Area B: Independent Mission illustration & copy
          const missionSvg = section.querySelector<SVGSVGElement>(
            '.about-principles__svg--mission',
          );
          if (missionSvg && !startedRef.current.missionSvg) {
            animateSvgDrawing(missionSvg, () => {
              startedRef.current.missionSvg = true;
            });
          }

          if (!startedRef.current.missionCopy) {
            gsap.from('.about-principles__pillar--mission .about-principles__pillar-copy', {
              y: 16,
              opacity: 0,
              duration: 0.65,
              delay: isDesktop ? 0.12 : 0,
              ease: MOTION.ease.architectural,
              clearProps: 'transform,opacity',
              onStart: () => {
                startedRef.current.missionCopy = true;
              },
              scrollTrigger: {
                trigger: '.about-principles__pillar--mission',
                start: 'top 84%',
                once: true,
              },
            });
          }

          // Area C: Core Values header
          if (!startedRef.current.valuesHeader) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.valuesHeader = true;
                },
                scrollTrigger: {
                  trigger: '.about-principles__values-header',
                  start: 'top 86%',
                  once: true,
                },
              })
              .from('.about-principles__values-meta', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              });
          }

          // Area C: Independent ScrollTrigger for each Value row
          const valueRows = gsap.utils.toArray<HTMLElement>(
            '.about-principles__value-row',
            section,
          );
          valueRows.forEach((row, idx) => {
            if (startedRef.current.values[idx]) return;
            const rule = row.querySelector('.about-principles__value-rule');
            const indexEl = row.querySelector('.about-principles__value-index');
            const titleInner = row.querySelector(
              '.about-principles__value-title-inner',
            );
            const descEl = row.querySelector('.about-principles__value-desc');

            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.values[idx] = true;
                },
                scrollTrigger: {
                  trigger: row,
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
                indexEl,
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.5,
                  clearProps: 'transform,opacity',
                },
                0.08,
              )
              .from(
                titleInner,
                {
                  yPercent: 105,
                  duration: 0.8,
                  clearProps: 'transform',
                },
                0.12,
              )
              .from(
                descEl,
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.6,
                  clearProps: 'transform,opacity',
                },
                0.22,
              );
          });

          // Area D: Closing philosophical statement
          if (!startedRef.current.closing) {
            gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                onStart: () => {
                  startedRef.current.closing = true;
                },
                scrollTrigger: {
                  trigger: '.about-principles__closing',
                  start: 'top 88%',
                  once: true,
                },
              })
              .from('.about-principles__closing-rule', {
                scaleX: 0,
                duration: 0.9,
                clearProps: 'transform',
              })
              .from(
                '.about-principles__closing-text',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.14,
              );
          }

          gsap.to('.about-principles__closing-text', {
            '--reveal-progress': '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-principles__closing',
              start: 'clamp(top 82%)',
              end: 'clamp(bottom 55%)',
              scrub: 0.7,
            },
          });
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-principles"
      aria-labelledby="about-principles-heading"
    >
      <div className="container">
        <div className="about-principles__header">
          <div className="about-principles__meta">
            <p className="about-principles__meta-item about-principles__meta-label">
              <span className="about-principles__marker" aria-hidden="true" />
              <span>03 / WHAT DRIVES US</span>
            </p>
            <p className="about-principles__meta-item about-principles__meta-tag">
              INTENT / ACTION / IMPACT
            </p>
          </div>
          <div className="about-principles__divider" aria-hidden="true" />
        </div>

        <div className="about-principles__intro">
          <h2
            id="about-principles-heading"
            className="about-principles__headline"
          >
            <span className="about-principles__headline-mask">
              <span className="about-principles__headline-inner">
                Purpose in thought.
              </span>
            </span>
            <span className="about-principles__headline-mask">
              <span className="about-principles__headline-inner about-principles__headline-accent">
                Precision in action.
              </span>
            </span>
          </h2>
          <p className="about-principles__subtext">
            The principles that guide what we build, how we build, and why it
            matters.
          </p>
        </div>

        <div className="about-principles__pillars">
          <div
            className="about-principles__pillars-rule about-principles__pillars-rule--top"
            aria-hidden="true"
          />

          <article className="about-principles__pillar about-principles__pillar--vision">
            <div className="about-principles__svg-wrap" aria-hidden="true">
              <svg
                className="about-principles__svg about-principles__svg--vision"
                viewBox="0 0 360 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Stage 01: Perspective horizon & vanishing construction guides */}
                <line
                  data-svg-group="guide"
                  x1="16"
                  y1="176"
                  x2="344"
                  y2="176"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />
                <line
                  data-svg-group="guide"
                  x1="180"
                  y1="20"
                  x2="180"
                  y2="200"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />
                <line
                  data-svg-group="guide"
                  x1="36"
                  y1="176"
                  x2="296"
                  y2="34"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />
                <line
                  data-svg-group="guide"
                  x1="324"
                  y1="176"
                  x2="180"
                  y2="34"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />

                {/* Stage 02: Rising architectural portal & cantilevered planes */}
                <path
                  data-svg-group="primary"
                  d="M68 176V92H184V176"
                  className="svg-stroke-primary"
                />
                <path
                  data-svg-group="primary"
                  d="M126 176V54H266V176"
                  className="svg-stroke-primary"
                />
                <path
                  data-svg-group="primary"
                  d="M180 54L296 34V176"
                  className="svg-stroke-primary"
                />

                {/* Stage 03: Secondary structural ribs & elevation lines */}
                <line
                  data-svg-group="secondary"
                  x1="96"
                  y1="176"
                  x2="96"
                  y2="92"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="156"
                  y1="176"
                  x2="156"
                  y2="54"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="216"
                  y1="176"
                  x2="216"
                  y2="54"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="68"
                  y1="132"
                  x2="266"
                  y2="132"
                  className="svg-stroke-secondary"
                />

                {/* Stage 04: Bronze architectural datum nodes */}
                <rect
                  data-svg-group="accent"
                  x="123"
                  y="51"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
                <rect
                  data-svg-group="accent"
                  x="293"
                  y="31"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
                <rect
                  data-svg-group="accent"
                  x="65"
                  y="173"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
              </svg>
            </div>

            <div className="about-principles__pillar-copy">
              <p className="about-principles__pillar-meta">01 / OUR VISION</p>
              <h3 className="about-principles__pillar-title">
                Build for tomorrow.
              </h3>
              <p className="about-principles__pillar-desc">
                To shape enduring spaces that respond thoughtfully to people,
                communities, and their surroundings — creating meaningful value
                for generations.
              </p>
            </div>
          </article>

          <div className="about-principles__pillars-sep" aria-hidden="true" />

          <article className="about-principles__pillar about-principles__pillar--mission">
            <div className="about-principles__svg-wrap" aria-hidden="true">
              <svg
                className="about-principles__svg about-principles__svg--mission"
                viewBox="0 0 360 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Stage 01: Vertical axonometric assembly axes */}
                <line
                  data-svg-group="guide"
                  x1="180"
                  y1="24"
                  x2="180"
                  y2="198"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />
                <line
                  data-svg-group="guide"
                  x1="92"
                  y1="66"
                  x2="92"
                  y2="162"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />
                <line
                  data-svg-group="guide"
                  x1="268"
                  y1="66"
                  x2="268"
                  y2="162"
                  className="svg-stroke-guide"
                  strokeDasharray="4 4"
                />

                {/* Stage 02: Layered axonometric structural planes */}
                <polygon
                  data-svg-group="primary"
                  points="180,126 268,162 180,198 92,162"
                  className="svg-stroke-primary"
                />
                <polygon
                  data-svg-group="primary"
                  points="180,76 268,112 180,148 92,112"
                  className="svg-stroke-primary"
                />
                <polygon
                  data-svg-group="primary"
                  points="180,26 268,62 180,98 92,62"
                  className="svg-stroke-primary"
                />

                {/* Stage 03: Intersecting structural grid & bracing */}
                <line
                  data-svg-group="secondary"
                  x1="136"
                  y1="44"
                  x2="224"
                  y2="80"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="224"
                  y1="44"
                  x2="136"
                  y2="80"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="136"
                  y1="94"
                  x2="224"
                  y2="130"
                  className="svg-stroke-secondary"
                />
                <line
                  data-svg-group="secondary"
                  x1="136"
                  y1="144"
                  x2="224"
                  y2="180"
                  className="svg-stroke-secondary"
                />

                {/* Stage 04: Bronze structural anchor nodes */}
                <rect
                  data-svg-group="accent"
                  x="177"
                  y="23"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
                <rect
                  data-svg-group="accent"
                  x="177"
                  y="109"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
                <rect
                  data-svg-group="accent"
                  x="177"
                  y="195"
                  width="6"
                  height="6"
                  className="svg-fill-accent"
                />
              </svg>
            </div>

            <div className="about-principles__pillar-copy">
              <p className="about-principles__pillar-meta">02 / OUR MISSION</p>
              <h3 className="about-principles__pillar-title">
                Deliver with purpose.
              </h3>
              <p className="about-principles__pillar-desc">
                To translate architectural intent into responsible construction
                through engineering discipline, thoughtful collaboration, and
                precision at every stage.
              </p>
            </div>
          </article>

          <div
            className="about-principles__pillars-rule about-principles__pillars-rule--bottom"
            aria-hidden="true"
          />
        </div>

        <div className="about-principles__values">
          <div className="about-principles__values-header">
            <h3 className="about-principles__values-meta about-principles__values-label">
              03 / OUR CORE VALUES
            </h3>
            <p className="about-principles__values-meta about-principles__values-sub">
              The standards we hold ourselves to.
            </p>
          </div>

          <ol className="about-principles__values-list">
            {CORE_VALUES.map((value) => (
              <li key={value.index} className="about-principles__value-row">
                <div className="about-principles__value-rule" aria-hidden="true" />
                <div className="about-principles__value-content">
                  <span
                    className="about-principles__value-index"
                    aria-hidden="true"
                  >
                    {value.index}
                  </span>
                  <h4 className="about-principles__value-title">
                    <span className="about-principles__value-title-mask">
                      <span className="about-principles__value-title-inner">
                        {value.title}
                      </span>
                    </span>
                  </h4>
                  <p className="about-principles__value-desc">
                    {value.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="about-principles__closing">
          <div className="about-principles__closing-rule" aria-hidden="true" />
          <p className="about-principles__closing-text">
            What we believe shapes what we build.
          </p>
        </div>
      </div>
    </section>
  );
}
