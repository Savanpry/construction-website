import { useRef } from 'react';
import aboutHeroArchitecture from '@/assets/images/about-hero-architecture.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './AboutHero.css';

export function AboutHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const completedRef = useRef({ intro: false, media: false });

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
            completedRef.current = { intro: true, media: true };
            gsap.set('.about-hero__headline-accent', {
              '--reveal-progress': '100%',
            });
            return;
          }

          // Stages 01-04: Immediate coordinated editorial entrance (skip if already completed)
          if (!completedRef.current.intro) {
            const introTl = gsap.timeline({
              defaults: { ease: MOTION.ease.architectural },
              onComplete: () => {
                completedRef.current.intro = true;
              },
            });

            introTl
              .from('.about-hero__meta-item', {
                y: 12,
                opacity: 0,
                duration: 0.6,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              })
              .from(
                '.about-hero__divider',
                {
                  scaleX: 0,
                  duration: 0.9,
                  clearProps: 'transform',
                },
                0.08,
              )
              .from(
                '.about-hero__headline-inner',
                {
                  yPercent: 105,
                  duration: 0.9,
                  stagger: 0.14,
                  clearProps: 'transform',
                },
                0.16,
              )
              .from(
                '.about-hero__narrative',
                {
                  y: 16,
                  opacity: 0,
                  duration: 0.65,
                  clearProps: 'transform,opacity',
                },
                0.42,
              );
          }

          // Stage 05-06: Cinematic image mask reveal & captions (skip if already completed)
          if (!completedRef.current.media) {
            gsap
              .timeline({
                onComplete: () => {
                  completedRef.current.media = true;
                },
                scrollTrigger: {
                  trigger: '.about-hero__media-mask',
                  start: 'top 98%',
                  once: true,
                },
              })
              .fromTo(
                '.about-hero__media-mask',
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
                '.about-hero__image',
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
                '.about-hero__caption',
                {
                  y: 10,
                  opacity: 0,
                  duration: 0.55,
                  ease: MOTION.ease.architectural,
                  clearProps: 'transform,opacity',
                },
                0.45,
              );
          }

          // Scroll-linked bronze typography reveal on second headline line
          gsap.to('.about-hero__headline-accent', {
            '--reveal-progress': '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-hero__headline',
              start: 'clamp(top 35%)',
              end: 'clamp(bottom 15%)',
              scrub: 0.65,
            },
          });

          // Desktop fine-pointer subtle vertical parallax
          if (isDesktop && isFinePointer) {
            gsap.to('.about-hero__media-parallax', {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: '.about-hero__media-mask',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-hero"
      aria-labelledby="about-hero-heading"
    >
      <div className="container">
        <div className="about-hero__header">
          <div className="about-hero__meta">
            <p className="about-hero__meta-item about-hero__meta-label">
              <span className="about-hero__marker" aria-hidden="true" />
              <span>01 / ABOUT AAKAR</span>
            </p>
            <p className="about-hero__meta-item about-hero__meta-tag">
              BUILT WITH PURPOSE — INDIA
            </p>
          </div>
          <div className="about-hero__divider" aria-hidden="true" />
        </div>

        <div className="about-hero__top">
          <h1 id="about-hero-heading" className="about-hero__headline">
            <span className="about-hero__headline-mask">
              <span className="about-hero__headline-inner">
                More than builders.
              </span>
            </span>
            <span className="about-hero__headline-mask">
              <span className="about-hero__headline-inner">
                <span className="about-hero__headline-accent">
                  Makers of tomorrow.
                </span>
              </span>
            </span>
          </h1>

          <p className="about-hero__narrative">
            At AAKAR Buildcon, architectural vision and engineering discipline
            come together to create spaces with purpose, precision, and lasting
            value.
          </p>
        </div>

        <figure className="about-hero__figure">
          <div className="about-hero__media-mask">
            <div className="about-hero__media-parallax">
              <img
                src={aboutHeroArchitecture}
                alt="Monumental exposed concrete architectural facade with structural ribs, recessed brickwork, and sharp sunlight shadows"
                width={1920}
                height={872}
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="about-hero__image"
              />
            </div>
          </div>
          <figcaption className="about-hero__caption">
            <span>01 — THE AAKAR PERSPECTIVE</span>
            <span className="about-hero__caption-secondary">
              ARCHITECTURE / ENGINEERING / PURPOSE
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
