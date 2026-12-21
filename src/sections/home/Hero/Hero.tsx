import { useRef } from 'react';
import { Link } from 'react-router-dom';
import heroArchitecture from '@/assets/images/hero-architecture.webp';
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/utils/gsap';
import './Hero.css';

const HEADLINE_LINES = ['Building', 'Beyond', 'Expectations.'] as const;

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const primaryCtaRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 769px)',
          isMobile: '(max-width: 768px)',
          isFinePointer: '(pointer: fine)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, isFinePointer, reduceMotion } = context.conditions ?? {};

          if (reduceMotion) return;

          const entrance = gsap.timeline({
            defaults: { ease: MOTION.ease.architectural },
          });

          entrance
            .fromTo(
              '.hero__media',
              { clipPath: 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1.3,
                ease: MOTION.ease.reveal,
                clearProps: 'clipPath',
              },
              0,
            )
            .fromTo(
              '.hero__image',
              { scale: 1.1 },
              {
                scale: 1,
                duration: 2,
                ease: 'power2.out',
                clearProps: 'transform',
              },
              0,
            )
            .from(
              '.hero__eyebrow',
              {
                y: 16,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.35,
            )
            .from(
              '.hero__headline-line-inner',
              {
                yPercent: 105,
                duration: 0.9,
                stagger: 0.13,
                clearProps: 'transform',
              },
              0.42,
            )
            .from(
              '.hero__description',
              {
                y: 16,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.88,
            )
            .from(
              '.hero__actions',
              {
                y: 16,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.98,
            )
            .from(
              '.hero__statement-line',
              {
                scaleX: 0,
                duration: 0.7,
                clearProps: 'transform',
              },
              1.05,
            )
            .from(
              ['.hero__statement-content', '.hero__scroll'],
              {
                y: 12,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                clearProps: 'transform,opacity',
              },
              1.15,
            );

          const scrollExit = gsap.timeline({
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });

          scrollExit
            .to(
              '.hero__media-parallax',
              {
                yPercent: isMobile ? 6 : 10,
                scale: isMobile ? 1.02 : 1.04,
                ease: 'none',
              },
              0,
            )
            .to(
              '.hero__content-scroll',
              {
                y: isMobile ? -24 : -48,
                opacity: 0.15,
                ease: 'none',
              },
              0,
            )
            .to(
              '.hero__bottom',
              {
                y: isMobile ? -12 : -24,
                opacity: 0,
                ease: 'none',
              },
              0,
            );

          const indicatorTween = gsap.fromTo(
            '.hero__scroll-line-fill',
            { yPercent: -100 },
            {
              yPercent: 100,
              duration: 1.8,
              repeat: -1,
              ease: 'power2.inOut',
            },
          );

          ScrollTrigger.create({
            trigger: hero,
            start: 'top bottom',
            end: 'bottom top',
            onEnter: () => indicatorTween.play(),
            onEnterBack: () => indicatorTween.play(),
            onLeave: () => indicatorTween.pause(),
            onLeaveBack: () => indicatorTween.pause(),
          });

          const ctaEl = primaryCtaRef.current;
          if (!isFinePointer || !ctaEl) return;

          const xTo = gsap.quickTo(ctaEl, 'x', { duration: 0.35, ease: 'power3.out' });
          const yTo = gsap.quickTo(ctaEl, 'y', { duration: 0.35, ease: 'power3.out' });

          const handleMouseMove = (event: MouseEvent) => {
            const rect = ctaEl.getBoundingClientRect();
            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;
            xTo(relX * 8);
            yTo(relY * 6);
          };

          const handleMouseLeave = () => {
            xTo(0);
            yTo(0);
          };

          ctaEl.addEventListener('mousemove', handleMouseMove);
          ctaEl.addEventListener('mouseleave', handleMouseLeave);

          return () => {
            ctaEl.removeEventListener('mousemove', handleMouseMove);
            ctaEl.removeEventListener('mouseleave', handleMouseLeave);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: heroRef },
  );

  return (
    <section ref={heroRef} className="hero" aria-label="Introduction">
      <div className="hero__media">
        <div className="hero__media-parallax">
          <img
            src={heroArchitecture}
            alt="Monumental contemporary architectural structure with cantilevered faceted concrete volumes in natural sunlight"
            width={1920}
            height={1080}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="hero__image"
          />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
      </div>

      <div className="hero__inner">
        <div className="hero__content-scroll">
          <div className="hero__content">
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-marker" aria-hidden="true" />
              <span>BUILT WITH PURPOSE. ROOTED IN INDIA.</span>
            </p>

            <h1 className="hero__headline">
              {HEADLINE_LINES.map((line) => (
                <span key={line} className="hero__headline-line">
                  <span className="hero__headline-line-inner">{line}</span>
                </span>
              ))}
            </h1>

            <p className="hero__description">
              Engineering spaces that stand the test of time.
            </p>

            <div className="hero__actions">
              <Link
                ref={primaryCtaRef}
                to="/projects"
                className="hero__cta-primary"
              >
                <span className="hero__cta-primary-label">Explore Projects</span>
                <svg
                  className="hero__arrow"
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

              <Link to="/services" className="hero__cta-secondary">
                <span>Our Expertise</span>
                <svg
                  className="hero__arrow"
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

        <div className="hero__bottom">
          <div className="hero__scroll" aria-hidden="true">
            <span className="hero__scroll-line">
              <span className="hero__scroll-line-fill" />
            </span>
            <span className="hero__scroll-label">SCROLL TO EXPLORE</span>
          </div>

          <aside className="hero__statement" aria-label="Brand statement">
            <div className="hero__statement-line" aria-hidden="true" />
            <div className="hero__statement-content">
              <p className="hero__statement-index">01 / BUILT FOR TOMORROW</p>
              <p className="hero__statement-text">Precision. Purpose. Progress.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
