import { useRef } from 'react';
import { Link } from 'react-router-dom';
import aboutArchitecture from '@/assets/images/about-architecture.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './AboutIntro.css';

export function AboutIntro() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 769px)',
          isMobile: '(max-width: 768px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          // Area A: Architectural metadata & divider reveal
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.about-intro__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.about-intro__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.about-intro__divider',
              {
                scaleX: 0,
                duration: 1,
                clearProps: 'transform',
              },
              0.1,
            );

          // Area B: Editorial headline line-by-line mask reveal
          gsap.from('.about-intro__headline-inner', {
            yPercent: 105,
            duration: 0.9,
            stagger: 0.14,
            ease: MOTION.ease.architectural,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.about-intro__headline',
              start: 'top 82%',
              once: true,
            },
          });

          // Area B: Scroll-driven bronze typography reveal on final line
          gsap.to('.about-intro__headline-accent', {
            '--reveal-progress': '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-intro__headline',
              start: 'top 75%',
              end: 'bottom 40%',
              scrub: 0.8,
            },
          });

          // Area C: Cinematic image mask reveal + caption
          gsap
            .timeline({
              scrollTrigger: {
                trigger: '.about-intro__media-mask',
                start: 'top 82%',
                once: true,
              },
            })
            .fromTo(
              '.about-intro__media-mask',
              { clipPath: 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1.35,
                ease: MOTION.ease.reveal,
                clearProps: 'clipPath',
              },
              0,
            )
            .fromTo(
              '.about-intro__image',
              { scale: 1.12 },
              {
                scale: 1,
                duration: 1.5,
                ease: MOTION.ease.architectural,
                clearProps: 'transform',
              },
              0,
            )
            .from(
              '.about-intro__caption',
              {
                y: 12,
                opacity: 0,
                duration: 0.6,
                ease: MOTION.ease.architectural,
                clearProps: 'transform,opacity',
              },
              0.55,
            );

          // Area C: Subtle internal image parallax (desktop/tablet)
          if (!isMobile) {
            gsap.to('.about-intro__media-parallax', {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: '.about-intro__media-mask',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }

          // Area C: Supporting content reveal
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.about-intro__body',
                start: 'top 82%',
                once: true,
              },
            })
            .from('.about-intro__eyebrow', {
              y: 14,
              opacity: 0,
              duration: 0.55,
              clearProps: 'transform,opacity',
            })
            .from(
              '.about-intro__subheading-inner',
              {
                yPercent: 105,
                duration: 0.8,
                stagger: 0.1,
                clearProps: 'transform',
              },
              0.1,
            )
            .from(
              ['.about-intro__paragraph', '.about-intro__cta'],
              {
                y: 18,
                opacity: 0,
                duration: 0.65,
                stagger: 0.1,
                clearProps: 'transform,opacity',
              },
              0.3,
            );
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="about-intro"
      aria-labelledby="about-intro-heading"
    >
      <div className="container">
        <div className="about-intro__header">
          <div className="about-intro__meta">
            <p className="about-intro__meta-item about-intro__meta-label">
              <span className="about-intro__marker" aria-hidden="true" />
              <span>01 / WHO WE ARE</span>
            </p>
            <p className="about-intro__meta-item about-intro__meta-brand">
              AAKAR BUILDCON — INDIA
            </p>
          </div>
          <div className="about-intro__divider" aria-hidden="true" />
        </div>

        <h2 id="about-intro-heading" className="about-intro__headline">
          <span className="about-intro__headline-mask">
            <span className="about-intro__headline-inner">We build more</span>
          </span>
          <span className="about-intro__headline-mask">
            <span className="about-intro__headline-inner">than structures.</span>
          </span>
          <span className="about-intro__headline-mask">
            <span className="about-intro__headline-inner">
              <span className="about-intro__headline-accent">
                We shape tomorrow.
              </span>
            </span>
          </span>
        </h2>

        <div className="about-intro__grid">
          <figure className="about-intro__media">
            <div className="about-intro__media-mask">
              <div className="about-intro__media-parallax">
                <img
                  src={aboutArchitecture}
                  alt="Exposed board-formed architectural concrete stairwell illuminated by a sharp shaft of natural sunlight"
                  width={1200}
                  height={1500}
                  loading="lazy"
                  decoding="async"
                  className="about-intro__image"
                />
              </div>
            </div>
            <figcaption className="about-intro__caption">
              <span>01 — THE ART OF BUILDING</span>
              <span className="about-intro__caption-secondary">FORM / FUNCTION</span>
            </figcaption>
          </figure>

          <div className="about-intro__body">
            <p className="about-intro__eyebrow">OUR PHILOSOPHY</p>
            <h3 className="about-intro__subheading">
              <span className="about-intro__subheading-mask">
                <span className="about-intro__subheading-inner">Built on trust.</span>
              </span>
              <span className="about-intro__subheading-mask">
                <span className="about-intro__subheading-inner">
                  Driven by precision.
                </span>
              </span>
            </h3>

            <p className="about-intro__paragraph">
              At AAKAR Buildcon, we bring architectural vision and engineering
              expertise together to create spaces with lasting purpose.
            </p>
            <p className="about-intro__paragraph">
              From the first foundation to the final detail, our approach is
              defined by craftsmanship, responsibility and a commitment to
              quality.
            </p>

            <Link to="/about" className="about-intro__cta">
              <span>Discover Our Story</span>
              <svg
                className="about-intro__cta-arrow"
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
    </section>
  );
}
