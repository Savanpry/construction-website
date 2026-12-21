import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import { ServicesClosingGraphic } from './ServicesClosingGraphic';
import './ServicesClosingCTA.css';

type EntranceStatus = 'idle' | 'running' | 'completed';

function prepareStrokes(elements: SVGGeometryElement[]) {
  elements.forEach((el) => {
    let len = 120;
    try {
      if (typeof el.getTotalLength === 'function') {
        const measured = el.getTotalLength();
        if (Number.isFinite(measured) && measured > 0) {
          len = Math.ceil(measured) + 2;
        }
      }
    } catch {
      // Fallback length
    }
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = `${len}`;
  });
}

function clearStrokes(elements: SVGGeometryElement[]) {
  elements.forEach((el) => {
    el.style.strokeDasharray = '';
    el.style.strokeDashoffset = '';
  });
}

// Proposed prototype copy — confirm final copy with business owner.
export function ServicesClosingCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const lifecycleRef = useRef<{
    content: EntranceStatus;
    svg: EntranceStatus;
  }>({
    content: 'idle',
    svg: 'idle',
  });

  const activeContentTlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const svgEl = svgRef.current;
      if (!section || !svgEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isMobile: '(max-width: 900.98px)',
          isStandard: 'all',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, reduceMotion } = context.conditions ?? {};
          const activeTimelines: gsap.core.Timeline[] = [];
          const runningCleanups: Array<() => void> = [];

          const contentTargets = gsap.utils.toArray<HTMLElement>(
            '.services-closing-cta__meta-item, .services-closing-cta__divider, .services-closing-cta__eyebrow, .services-closing-cta__headline-line, .services-closing-cta__subtext, .services-closing-cta__action-wrap',
            section,
          );

          const datumClipRect = svgEl.querySelector<SVGRectElement>(
            '.closing-datum-clip-rect',
          );
          const primaryStrokes = gsap.utils.toArray<SVGGeometryElement>(
            '.closing-primary-stroke',
            svgEl,
          );
          const secondaryStrokes = gsap.utils.toArray<SVGGeometryElement>(
            '.closing-secondary-stroke',
            svgEl,
          );
          const accentStrokes = gsap.utils.toArray<SVGGeometryElement>(
            '.closing-accent-stroke',
            svgEl,
          );
          const nodes = gsap.utils.toArray<SVGElement>('.closing-node', svgEl);
          const allStrokes = [
            ...primaryStrokes,
            ...secondaryStrokes,
            ...accentStrokes,
          ];

          const resolveContentToFinal = () => {
            gsap.set(contentTargets, { clearProps: 'transform,opacity' });
            lifecycleRef.current.content = 'completed';
            activeContentTlRef.current = null;
          };

          const resolveSvgToFinal = () => {
            clearStrokes(allStrokes);
            gsap.set(nodes, { clearProps: 'opacity,transform' });
            if (datumClipRect) {
              datumClipRect.setAttribute('height', '248');
            }
            lifecycleRef.current.svg = 'completed';
          };

          if (reduceMotion) {
            resolveContentToFinal();
            resolveSvgToFinal();
            return;
          }

          // 1. Editorial Entrance Timeline (Metadata -> Divider -> Eyebrow -> Headline -> Copy -> CTA)
          if (lifecycleRef.current.content === 'completed') {
            resolveContentToFinal();
          } else {
            const contentTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: section,
                  start: isMobile ? 'top 86%' : 'top 82%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.content === 'idle') {
                      lifecycleRef.current.content = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.content = 'completed';
                  activeContentTlRef.current = null;
                },
              })
              .from('.services-closing-cta__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.services-closing-cta__divider',
                {
                  scaleX: 0,
                  duration: 0.85,
                  clearProps: 'transform',
                },
                0.08,
              )
              .from(
                '.services-closing-cta__eyebrow',
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.5,
                  clearProps: 'transform,opacity',
                },
                0.15,
              )
              .from(
                '.services-closing-cta__headline-line',
                {
                  yPercent: 105,
                  duration: isMobile ? 0.85 : 1.08,
                  stagger: 0.14,
                  clearProps: 'transform',
                },
                0.22,
              )
              .from(
                '.services-closing-cta__subtext',
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.68,
                  clearProps: 'transform,opacity',
                },
                0.48,
              )
              .from(
                '.services-closing-cta__action-wrap',
                {
                  y: 12,
                  opacity: 0,
                  duration: 0.6,
                  clearProps: 'transform,opacity',
                },
                0.62,
              );

            activeContentTlRef.current = contentTl;
            section.dataset.contentDuration = contentTl
              .totalDuration()
              .toFixed(3);
            activeTimelines.push(contentTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.content === 'running') {
                contentTl.kill();
                resolveContentToFinal();
              }
            });
          }

          // 2. Separate One-Time Architectural SVG Drawing Timeline (~1.55s)
          if (lifecycleRef.current.svg === 'completed') {
            resolveSvgToFinal();
          } else {
            prepareStrokes(allStrokes);
            gsap.set(nodes, { opacity: 0 });
            if (datumClipRect) datumClipRect.setAttribute('height', '0');

            const svgTl = gsap
              .timeline({
                defaults: { ease: MOTION.ease.architectural },
                scrollTrigger: {
                  trigger: svgEl,
                  start: isMobile ? 'top 88%' : 'top 84%',
                  once: true,
                  onEnter: () => {
                    if (lifecycleRef.current.svg === 'idle') {
                      lifecycleRef.current.svg = 'running';
                    }
                  },
                },
                onComplete: () => {
                  lifecycleRef.current.svg = 'completed';
                },
              });

            if (datumClipRect) {
              svgTl.to(
                datumClipRect,
                { attr: { height: 248 }, duration: 0.55 },
                0,
              );
            }

            svgTl
              .to(
                primaryStrokes,
                { strokeDashoffset: 0, duration: 0.72, stagger: 0.045 },
                0.2,
              )
              .to(
                secondaryStrokes,
                { strokeDashoffset: 0, duration: 0.55, stagger: 0.05 },
                0.56,
              )
              .to(
                accentStrokes,
                { strokeDashoffset: 0, duration: 0.58, stagger: 0.07 },
                0.86,
              )
              .to(
                nodes,
                { opacity: 1, duration: 0.32, stagger: 0.06 },
                1.2,
              );

            section.dataset.svgDuration = svgTl.totalDuration().toFixed(3);
            activeTimelines.push(svgTl);
            runningCleanups.push(() => {
              if (lifecycleRef.current.svg === 'running') {
                svgTl.kill();
                resolveSvgToFinal();
              }
            });
          }

          return () => {
            runningCleanups.forEach((fn) => fn());
            activeTimelines.forEach((tl) => tl.kill());
            activeTimelines.length = 0;
            activeContentTlRef.current = null;
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  // Immediately resolve CTA & content if CTA receives keyboard focus before entrance completes
  const handleCtaFocus = () => {
    if (lifecycleRef.current.content !== 'completed') {
      activeContentTlRef.current?.progress(1).kill();
      const section = sectionRef.current;
      if (section) {
        const targets = section.querySelectorAll(
          '.services-closing-cta__meta-item, .services-closing-cta__divider, .services-closing-cta__eyebrow, .services-closing-cta__headline-line, .services-closing-cta__subtext, .services-closing-cta__action-wrap',
        );
        gsap.set(targets, { clearProps: 'transform,opacity' });
      }
      lifecycleRef.current.content = 'completed';
    }
  };

  return (
    <section
      ref={sectionRef}
      className="services-closing-cta"
      aria-labelledby="services-closing-cta-heading"
    >
      <div className="container">
        {/* Section Metadata */}
        <header className="services-closing-cta__header">
          <div className="services-closing-cta__meta">
            <span className="services-closing-cta__meta-item services-closing-cta__meta-label">
              <span
                className="services-closing-cta__marker"
                aria-hidden="true"
              />
              <span>06 / NEXT STEPS</span>
            </span>
            <span className="services-closing-cta__meta-item services-closing-cta__meta-tag">
              PROJECT / ENQUIRY
            </span>
          </div>
          <div className="services-closing-cta__divider" aria-hidden="true" />
        </header>

        {/* Asymmetric Editorial Statement & Architectural Signature Graphic */}
        <div className="services-closing-cta__grid">
          <div className="services-closing-cta__content">
            <p className="services-closing-cta__eyebrow">
              EVERY PROJECT BEGINS SOMEWHERE
            </p>
            <h2
              id="services-closing-cta-heading"
              className="services-closing-cta__headline"
            >
              <span className="services-closing-cta__headline-mask">
                <span className="services-closing-cta__headline-line">
                  Let&apos;s build
                </span>
              </span>
              <span className="services-closing-cta__headline-mask">
                <span className="services-closing-cta__headline-line services-closing-cta__headline-accent">
                  something considered.
                </span>
              </span>
            </h2>
            <p className="services-closing-cta__subtext">
              From the first conversation to the details that define the
              finished environment, let&apos;s explore what your project could
              become.
            </p>

            <div className="services-closing-cta__action-wrap">
              <Link
                to="/contact"
                className="services-closing-cta__button"
                onFocus={handleCtaFocus}
              >
                <span>Discuss your project</span>
                <span
                  className="services-closing-cta__button-arrow"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="services-closing-cta__graphic">
            <ServicesClosingGraphic svgRef={svgRef} />
          </div>
        </div>

        {/* Closing Architectural Rule Separating CTA from Dark Footer */}
        <div className="services-closing-cta__closing" aria-hidden="true">
          <span className="services-closing-cta__closing-label">
            CONSIDERED PRACTICE
          </span>
          <span>INTENT / EXECUTION / DETAIL</span>
        </div>
      </div>
    </section>
  );
}
