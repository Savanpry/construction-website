import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './CompanyStats.css';

interface StatMetric {
  index: string;
  value: number;
  decimals: number;
  suffix: string;
  label: string;
}

// Temporary demonstration metrics — replace with verified AAKAR Buildcon figures.
const METRICS: readonly StatMetric[] = [
  { index: '01', value: 15, decimals: 0, suffix: '+', label: 'Years of expertise' },
  { index: '02', value: 120, decimals: 0, suffix: '+', label: 'Projects delivered' },
  { index: '03', value: 2.5, decimals: 1, suffix: 'M+', label: 'Sq. ft. developed' },
  { index: '04', value: 98, decimals: 0, suffix: '%', label: 'Client satisfaction' },
];

function formatMetricValue(value: number, decimals: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return decimals > 0
    ? safeValue.toFixed(decimals)
    : Math.round(safeValue).toString();
}

export function CompanyStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const grid = gridRef.current;
      if (!section || !grid) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 769px)',
          isMobile: '(max-width: 768.98px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          // Area A: Metadata & top divider reveal
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.stats-section__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.stats-section__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.stats-section__divider',
              {
                scaleX: 0,
                duration: 0.95,
                clearProps: 'transform',
              },
              0.1,
            );

          // Area B: Headline & supporting sentence
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.stats-section__headline',
                start: 'top 84%',
                once: true,
              },
            })
            .from('.stats-section__headline-inner', {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.12,
              clearProps: 'transform',
            })
            .from(
              '.stats-section__subtext',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.25,
            );

          // Area C: Architectural grid construction + masked number & label reveal
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: grid,
                start: 'top 82%',
                once: true,
              },
            })
            .from('.stats-section__grid-rule', {
              scaleX: 0,
              duration: 0.95,
              stagger: 0.1,
              clearProps: 'transform',
            })
            .from(
              '.stats-section__separator',
              {
                scaleY: 0,
                duration: 0.8,
                stagger: 0.1,
                clearProps: 'transform',
              },
              0.12,
            )
            .from(
              '.stats-section__value-inner',
              {
                yPercent: isMobile ? 70 : 90,
                duration: 0.8,
                stagger: 0.1,
                clearProps: 'transform',
              },
              0.18,
            )
            .from(
              ['.stats-section__index', '.stats-section__label'],
              {
                y: 12,
                opacity: 0,
                duration: 0.55,
                stagger: 0.05,
                clearProps: 'transform,opacity',
              },
              0.2,
            );

          // Area C: Scroll-synchronized numerical counters (clamped so end is reachable)
          const counterTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: grid,
              start: 'clamp(top 85%)',
              end: 'clamp(top 35%)',
              scrub: 0.6,
            },
          });

          METRICS.forEach((metric, index) => {
            const el = numberRefs.current[index];
            if (!el) return;

            const proxy = { value: 0 };
            el.textContent = formatMetricValue(0, metric.decimals);

            counterTimeline.to(
              proxy,
              {
                value: metric.value,
                duration: 1,
                ease: 'none',
                onUpdate: () => {
                  el.textContent = formatMetricValue(proxy.value, metric.decimals);
                },
              },
              0,
            );
          });

          // Area D: Closing metadata coordinated with grid visibility
          gsap.from('.stats-section__closing-item', {
            y: 10,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            delay: 0.3,
            ease: MOTION.ease.architectural,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: grid,
              start: 'top 82%',
              once: true,
            },
          });

          return () => {
            METRICS.forEach((metric, index) => {
              const el = numberRefs.current[index];
              if (el) {
                el.textContent = formatMetricValue(metric.value, metric.decimals);
              }
            });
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
      className="stats-section"
      aria-labelledby="stats-section-heading"
    >
      <div className="container">
        <div className="stats-section__header">
          <div className="stats-section__meta">
            <p className="stats-section__meta-item stats-section__meta-label">
              <span className="stats-section__marker" aria-hidden="true" />
              <span>02 / BUILT ON COMMITMENT</span>
            </p>
            <p className="stats-section__meta-item stats-section__meta-tag">
              THE AAKAR STANDARD
            </p>
          </div>
          <div className="stats-section__divider" aria-hidden="true" />
        </div>

        <div className="stats-section__intro">
          <h2 id="stats-section-heading" className="stats-section__headline">
            <span className="stats-section__headline-mask">
              <span className="stats-section__headline-inner">
                Measured in more
              </span>
            </span>
            <span className="stats-section__headline-mask">
              <span className="stats-section__headline-inner">
                than{' '}
                <span className="stats-section__headline-accent">numbers.</span>
              </span>
            </span>
          </h2>
          <p className="stats-section__subtext">
            Every detail matters. Every milestone has a purpose.
          </p>
        </div>

        <div ref={gridRef} className="stats-section__grid">
          <div
            className="stats-section__grid-rule stats-section__grid-rule--top"
            aria-hidden="true"
          />

          {METRICS.map((metric, index) => {
            const cellClassName = [
              'stats-section__cell',
              index === 0 ? 'stats-section__cell--first' : '',
              index === METRICS.length - 1 ? 'stats-section__cell--last' : '',
              index % 2 === 0 ? 'stats-section__cell--odd' : 'stats-section__cell--even',
              index < 2 ? 'stats-section__cell--top-row' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div key={metric.index} className={cellClassName}>
                {index > 0 && (
                  <div
                    className="stats-section__separator"
                    aria-hidden="true"
                  />
                )}

                <span className="stats-section__index">{metric.index}</span>

                <div className="stats-section__value-group">
                  <span className="visually-hidden">
                    {formatMetricValue(metric.value, metric.decimals)}
                    {metric.suffix}
                  </span>
                  <div className="stats-section__value-mask" aria-hidden="true">
                    <div className="stats-section__value-inner">
                      <span
                        ref={(el) => {
                          numberRefs.current[index] = el;
                        }}
                        className="stats-section__number"
                      >
                        {formatMetricValue(metric.value, metric.decimals)}
                      </span>
                      <span className="stats-section__suffix">{metric.suffix}</span>
                    </div>
                  </div>
                </div>

                <p className="stats-section__label">{metric.label}</p>
              </div>
            );
          })}

          <div
            className="stats-section__grid-rule stats-section__grid-rule--bottom"
            aria-hidden="true"
          />
        </div>

        <p className="stats-section__note">
          Illustrative demonstration figures — verified company metrics pending.
        </p>

        <div className="stats-section__closing">
          <p className="stats-section__closing-item">
            PRECISION IN EVERY DETAIL.
          </p>
          <p className="stats-section__closing-item stats-section__closing-right">
            BUILT FOR THE FUTURE
          </p>
        </div>
      </div>
    </section>
  );
}
