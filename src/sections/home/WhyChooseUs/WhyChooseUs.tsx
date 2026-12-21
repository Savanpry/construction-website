import { useRef } from 'react';
import { Link } from 'react-router-dom';
import whyAakarImage from '@/assets/images/why-aakar.webp';
import { gsap, MOTION, useGSAP } from '@/utils/gsap';
import './WhyChooseUs.css';

interface Commitment {
  index: string;
  title: string;
  description: string;
}

// Proposed brand-positioning commitments — confirm final copy with business.
const COMMITMENTS: readonly Commitment[] = [
  {
    index: '01',
    title: 'Uncompromising Quality',
    description:
      'We approach every detail with care, prioritizing material integrity, craftsmanship, and consistent construction standards.',
  },
  {
    index: '02',
    title: 'Engineering Excellence',
    description:
      'We bring technical understanding and architectural thinking together to create thoughtful, functional, and enduring spaces.',
  },
  {
    index: '03',
    title: 'Transparent Partnerships',
    description:
      'We believe successful projects are built through clear communication, accountability, and collaboration at every stage.',
  },
  {
    index: '04',
    title: 'Long-Term Value',
    description:
      'Our approach considers durability, functionality, and lasting purpose beyond the completion of construction.',
  },
];

export function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null);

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
          if (reduceMotion) return;

          // Metadata & top divider
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.why-aakar__header',
                start: 'top 86%',
                once: true,
              },
            })
            .from('.why-aakar__meta-item', {
              y: 12,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            })
            .from(
              '.why-aakar__divider',
              {
                scaleX: 0,
                duration: 0.95,
                clearProps: 'transform',
              },
              0.1,
            );

          // Headline & supporting copy
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.why-aakar__headline',
                start: 'top 84%',
                once: true,
              },
            })
            .from('.why-aakar__headline-inner', {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.14,
              clearProps: 'transform',
            })
            .from(
              '.why-aakar__subtext',
              {
                y: 14,
                opacity: 0,
                duration: 0.6,
                clearProps: 'transform,opacity',
              },
              0.26,
            );

          // Architectural image reveal & caption
          gsap
            .timeline({
              scrollTrigger: {
                trigger: '.why-aakar__media-mask',
                start: 'top 82%',
                once: true,
              },
            })
            .fromTo(
              '.why-aakar__media-mask',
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
              '.why-aakar__image',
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
              '.why-aakar__caption',
              {
                y: 12,
                opacity: 0,
                duration: 0.55,
                ease: MOTION.ease.architectural,
                clearProps: 'transform,opacity',
              },
              0.5,
            );

          // Subtle desktop-only vertical image parallax
          if (isDesktop) {
            gsap.to('.why-aakar__media-parallax', {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: '.why-aakar__media-mask',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }

          // Commitment list staggered reveal & CTA
          gsap
            .timeline({
              defaults: { ease: MOTION.ease.architectural },
              scrollTrigger: {
                trigger: '.why-aakar__list',
                start: 'top 82%',
                once: true,
              },
            })
            .from('.why-aakar__item-rule', {
              scaleX: 0,
              duration: 0.85,
              stagger: 0.08,
              clearProps: 'transform',
            })
            .from(
              '.why-aakar__item-content',
              {
                y: 16,
                opacity: 0,
                duration: 0.65,
                stagger: 0.09,
                clearProps: 'transform,opacity',
              },
              0.12,
            )
            .from(
              '.why-aakar__cta',
              {
                y: 12,
                opacity: 0,
                duration: 0.55,
                clearProps: 'transform,opacity',
              },
              0.42,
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
      className="why-aakar"
      aria-labelledby="why-aakar-heading"
    >
      <div className="container">
        <div className="why-aakar__header">
          <div className="why-aakar__meta">
            <p className="why-aakar__meta-item why-aakar__meta-label">
              <span className="why-aakar__marker" aria-hidden="true" />
              <span>05 / WHY AAKAR</span>
            </p>
            <p className="why-aakar__meta-item why-aakar__meta-tag">
              THE DIFFERENCE IS IN THE DETAIL
            </p>
          </div>
          <div className="why-aakar__divider" aria-hidden="true" />
        </div>

        <div className="why-aakar__intro">
          <h2 id="why-aakar-heading" className="why-aakar__headline">
            <span className="why-aakar__headline-mask">
              <span className="why-aakar__headline-inner">Built differently.</span>
            </span>
            <span className="why-aakar__headline-mask">
              <span className="why-aakar__headline-inner why-aakar__headline-accent">
                Built with purpose.
              </span>
            </span>
          </h2>
          <p className="why-aakar__subtext">
            Because exceptional construction begins long before the first
            foundation.
          </p>
        </div>

        <div className="why-aakar__grid">
          <figure className="why-aakar__figure">
            <div className="why-aakar__media-mask">
              <div className="why-aakar__media-parallax">
                <img
                  src={whyAakarImage}
                  alt="Architectural concrete staircase detail with precision step grooves and sharp natural sunlight shadows"
                  width={1200}
                  height={1500}
                  loading="lazy"
                  decoding="async"
                  className="why-aakar__image"
                />
              </div>
            </div>
            <figcaption className="why-aakar__caption">
              <span>01 — THE AAKAR APPROACH</span>
              <span className="why-aakar__caption-secondary">
                PRECISION / PURPOSE
              </span>
            </figcaption>
          </figure>

          <div className="why-aakar__commitments">
            <ol className="why-aakar__list">
              {COMMITMENTS.map((item) => (
                <li key={item.index} className="why-aakar__item">
                  <div className="why-aakar__item-rule" aria-hidden="true" />
                  <div className="why-aakar__item-content">
                    <span className="why-aakar__item-index">{item.index}</span>
                    <div className="why-aakar__item-body">
                      <h3 className="why-aakar__item-title">{item.title}</h3>
                      <p className="why-aakar__item-desc">{item.description}</p>
                    </div>
                  </div>
                </li>
              ))}
              <li className="why-aakar__item-end" aria-hidden="true">
                <div className="why-aakar__item-rule" />
              </li>
            </ol>

            <Link to="/about" className="why-aakar__cta">
              <span>MORE ABOUT AAKAR</span>
              <svg
                className="why-aakar__cta-arrow"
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
