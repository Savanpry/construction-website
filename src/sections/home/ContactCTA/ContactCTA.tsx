import { useRef } from 'react';
import { Link } from 'react-router-dom';
import contactArchitecture from '@/assets/images/contact-architecture.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './ContactCTA.css';

export function ContactCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const primaryHitRef = useRef<HTMLAnchorElement>(null);
  const primaryVisualRef = useRef<HTMLSpanElement>(null);
  const conversionTlRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 961px)',
          isTabletOrMobile: '(max-width: 960.98px)',
          isFinePointer: '(hover: hover) and (pointer: fine)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, isFinePointer, reduceMotion } =
            context.conditions ?? {};

          if (reduceMotion) {
            conversionTlRef.current = null;
            gsap.set('.contact-cta__headline-accent', {
              '--reveal-progress': '100%',
            });
            return;
          }

          // Area A: Metadata & horizontal divider
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.contact-cta__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.contact-cta__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.contact-cta__divider',
              {
                scaleX: 0,
                duration: 0.95,
                clearProps: 'transform',
              },
              0.1,
            );

          // Area B: Masked headline reveal + scroll-linked bronze typography wipe
          gsap.from('.contact-cta__headline-inner', {
            yPercent: 105,
            duration: 0.9,
            stagger: 0.14,
            ease: MOTION.ease.architectural,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.contact-cta__headline',
              start: 'top 84%',
              once: true,
            },
          });

          gsap.to('.contact-cta__headline-accent', {
            '--reveal-progress': '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.contact-cta__headline',
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: 0.7,
            },
          });

          // Area C: Supporting copy & CTAs
          conversionTlRef.current = gsap.from(
            ['.contact-cta__copy', '.contact-cta__actions'],
            {
              y: 16,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: MOTION.ease.architectural,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: '.contact-cta__conversion',
                start: 'top 85%',
                once: true,
              },
            },
          );

          // Area D: Panoramic architectural image reveal & captions
          gsap
            .timeline({
              scrollTrigger: {
                trigger: '.contact-cta__media-mask',
                start: 'top 84%',
                once: true,
              },
            })
            .fromTo(
              '.contact-cta__media-mask',
              { clipPath: 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1.15,
                ease: MOTION.ease.reveal,
                clearProps: 'clipPath',
              },
              0,
            )
            .fromTo(
              '.contact-cta__image',
              { scale: 1.06 },
              {
                scale: 1,
                duration: 1.3,
                ease: MOTION.ease.architectural,
                clearProps: 'transform',
              },
              0,
            )
            .from(
              '.contact-cta__caption',
              {
                y: 10,
                opacity: 0,
                duration: 0.55,
                ease: MOTION.ease.architectural,
                clearProps: 'transform,opacity',
              },
              0.45,
            );

          // Desktop fine-pointer subtle vertical parallax
          if (isDesktop && isFinePointer) {
            gsap.to('.contact-cta__media-parallax', {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: '.contact-cta__media-mask',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }

          // Restrained magnetic interaction on inner visual wrapper (desktop fine pointer only)
          const hitEl = primaryHitRef.current;
          const visualEl = primaryVisualRef.current;
          if (!isDesktop || !isFinePointer || !hitEl || !visualEl) {
            return () => {
              conversionTlRef.current = null;
            };
          }

          const xTo = gsap.quickTo(visualEl, 'x', {
            duration: 0.35,
            ease: 'power3.out',
          });
          const yTo = gsap.quickTo(visualEl, 'y', {
            duration: 0.35,
            ease: 'power3.out',
          });

          let cachedRect: DOMRect | null = null;

          const invalidateRect = () => {
            cachedRect = null;
          };

          const handlePointerEnter = () => {
            cachedRect = hitEl.getBoundingClientRect();
          };

          const handlePointerMove = (event: PointerEvent) => {
            if (!cachedRect) {
              cachedRect = hitEl.getBoundingClientRect();
            }
            const relX = (event.clientX - cachedRect.left) / cachedRect.width - 0.5;
            const relY = (event.clientY - cachedRect.top) / cachedRect.height - 0.5;
            const clampedX = Math.max(-5, Math.min(5, relX * 10));
            const clampedY = Math.max(-4, Math.min(4, relY * 8));
            xTo(clampedX);
            yTo(clampedY);
          };

          const resetMagnetic = () => {
            cachedRect = null;
            xTo(0);
            yTo(0);
          };

          hitEl.addEventListener('pointerenter', handlePointerEnter);
          hitEl.addEventListener('pointermove', handlePointerMove);
          hitEl.addEventListener('pointerleave', resetMagnetic);
          hitEl.addEventListener('pointercancel', resetMagnetic);
          window.addEventListener('scroll', invalidateRect, { passive: true });
          window.addEventListener('resize', invalidateRect, { passive: true });

          return () => {
            conversionTlRef.current = null;
            hitEl.removeEventListener('pointerenter', handlePointerEnter);
            hitEl.removeEventListener('pointermove', handlePointerMove);
            hitEl.removeEventListener('pointerleave', resetMagnetic);
            hitEl.removeEventListener('pointercancel', resetMagnetic);
            window.removeEventListener('scroll', invalidateRect);
            window.removeEventListener('resize', invalidateRect);
            gsap.killTweensOf(visualEl);
            gsap.set(visualEl, { clearProps: 'transform' });
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const handleCtaFocus = () => {
    const tl = conversionTlRef.current;
    if (tl && tl.progress() < 1) {
      tl.progress(1);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="contact-cta"
      aria-labelledby="contact-cta-heading"
    >
      <div className="container">
        <div className="contact-cta__header">
          <div className="contact-cta__meta">
            <p className="contact-cta__meta-item contact-cta__meta-label">
              <span className="contact-cta__marker" aria-hidden="true" />
              <span>07 / LET&apos;S BUILD</span>
            </p>
            <p className="contact-cta__meta-item contact-cta__meta-tag">
              THE NEXT CHAPTER
            </p>
          </div>
          <div className="contact-cta__divider" aria-hidden="true" />
        </div>

        <div className="contact-cta__top">
          <h2 id="contact-cta-heading" className="contact-cta__headline">
            <span className="contact-cta__headline-mask">
              <span className="contact-cta__headline-inner">
                Great things begin
              </span>
            </span>
            <span className="contact-cta__headline-mask">
              <span className="contact-cta__headline-inner">
                <span className="contact-cta__headline-accent">
                  with a conversation.
                </span>
              </span>
            </span>
          </h2>

          <div className="contact-cta__conversion">
            <p className="contact-cta__copy">
              Every vision deserves a strong foundation. Let&apos;s build
              something meaningful together.
            </p>

            <div className="contact-cta__actions">
              <Link
                ref={primaryHitRef}
                to="/contact"
                className="contact-cta__primary"
                onFocus={handleCtaFocus}
              >
                <span
                  ref={primaryVisualRef}
                  className="contact-cta__primary-visual"
                >
                  <span className="contact-cta__primary-label">
                    START A PROJECT
                  </span>
                  <svg
                    className="contact-cta__arrow"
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
                </span>
              </Link>

              <Link
                to="/contact"
                className="contact-cta__secondary"
                onFocus={handleCtaFocus}
              >
                <span>GET IN TOUCH</span>
                <svg
                  className="contact-cta__arrow"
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

        <figure className="contact-cta__figure">
          <div className="contact-cta__media-mask">
            <div className="contact-cta__media-parallax">
              <img
                src={contactArchitecture}
                alt="Monumental exposed concrete structural columns and beams illuminated by warm natural daylight"
                width={1920}
                height={740}
                loading="lazy"
                decoding="async"
                className="contact-cta__image"
              />
            </div>
          </div>
          <figcaption className="contact-cta__caption">
            <span>VISION / PURPOSE</span>
            <span className="contact-cta__caption-secondary">
              BUILT TOGETHER
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
