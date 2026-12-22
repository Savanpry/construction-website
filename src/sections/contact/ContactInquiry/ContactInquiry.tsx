import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '@/components/common/SmoothScroll';
import { gsap, MOTION, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/utils/gsap';
import {
  getFirstInvalidStep,
  INITIAL_INQUIRY_DATA,
  isStepValid,
  PROJECT_STAGES,
  PROJECT_TYPES,
  submitProjectInquiry,
  TIMELINE_OPTIONS,
  type ContactInquiryData,
  type InquiryFieldErrors,
  type InquiryStep,
  type SubmissionResult,
} from './contactInquiryTypes';
import './ContactInquiry.css';

/*
 * Proposed prototype content pending business-owner approval.
 * Submission operates in clearly disclosed prototype preview mode until
 * a verified backend inquiry endpoint is connected.
 */

const STEP_INDEX_ITEMS: readonly { step: InquiryStep; num: string; label: string }[] = [
  { step: 1, num: '01', label: 'Your project' },
  { step: 2, num: '02', label: 'Project details' },
  { step: 3, num: '03', label: 'Your information' },
] as const;

export function scrollToProjectInquirySection() {
  const target = document.getElementById('project-inquiry');
  if (!target) return;

  const headerEl = document.querySelector<HTMLElement>('.site-header');
  const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 88;
  const lenis = getLenis();

  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(target, { offset: -headerHeight });
  } else {
    const y = target.getBoundingClientRect().top + window.scrollY - headerHeight;
    window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
  }

  const heading = target.querySelector<HTMLElement>('.ci-step__heading');
  heading?.focus({ preventScroll: true });
}

interface PendingTransition {
  txId: number;
  dir: 'forward' | 'backward';
  focusMode: 'heading' | 'error' | 'none';
  errors: InquiryFieldErrors;
  targetStep: InquiryStep;
}

export function ContactInquiry() {
  const { hash } = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const stepStageRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const locationInputRef = useRef<HTMLInputElement>(null);
  const stageSelectRef = useRef<HTMLSelectElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const firstRadioRef = useRef<HTMLInputElement>(null);

  const entranceStateRef = useRef<'idle' | 'running' | 'completed'>('idle');
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);
  const completeEntranceRef = useRef<(() => void) | null>(null);

  const transitionIdRef = useRef(0);
  const activeStepTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingInRef = useRef<PendingTransition | null>(null);

  const [step, setStep] = useState<InquiryStep>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<InquiryStep>(1);
  const [formData, setFormData] = useState<ContactInquiryData>(INITIAL_INQUIRY_DATA);
  const [errors, setErrors] = useState<InquiryFieldErrors>({});
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const focusFirstInvalid = useCallback(
    (fieldErrors: InquiryFieldErrors, currentStep: InquiryStep) => {
      if (currentStep === 1 && fieldErrors.projectType) {
        firstRadioRef.current?.focus();
      } else if (currentStep === 2) {
        if (fieldErrors.location) locationInputRef.current?.focus();
        else if (fieldErrors.stage) stageSelectRef.current?.focus();
      } else if (currentStep === 3) {
        if (fieldErrors.fullName) nameInputRef.current?.focus();
        else if (fieldErrors.email) emailInputRef.current?.focus();
        else if (fieldErrors.phone) phoneInputRef.current?.focus();
      }
    },
    []
  );

  const handleFocusWithin = useCallback(() => {
    if (entranceStateRef.current !== 'completed') {
      entranceTlRef.current?.scrollTrigger?.kill();
      entranceTlRef.current?.kill();
      entranceTlRef.current = null;
      completeEntranceRef.current?.();
    }
    if (activeStepTlRef.current && activeStepTlRef.current.isActive()) {
      activeStepTlRef.current.progress(1);
    }
  }, []);

  // Authoritative hash scroll effect (/contact#project-inquiry)
  useEffect(() => {
    if (hash !== '#project-inquiry') return;
    const timer = window.setTimeout(() => {
      handleFocusWithin();
      scrollToProjectInquirySection();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash, handleFocusWithin]);

  // Resolve active transition immediately if user enables reduced-motion mid-transition
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      if (mql.matches) {
        if (activeStepTlRef.current) {
          activeStepTlRef.current.progress(1);
        }
        if (entranceTlRef.current) {
          entranceTlRef.current.progress(1);
        }
      }
    };
    mql.addEventListener('change', onMotionChange);
    return () => mql.removeEventListener('change', onMotionChange);
  }, []);

  // Coordinated Scroll Entrance (~1.32s)
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const topRule = section.querySelector('.ci-open__rule');
      const metaItems = section.querySelectorAll('.ci-open__meta-item');
      const headlineInners = section.querySelectorAll('.ci-open__headline-inner');
      const copyEl = section.querySelector('.ci-open__copy');
      const indexItems = section.querySelectorAll('.ci-index__item');
      const formShell = section.querySelector('.ci-form-shell');

      const applyCompleted = () => {
        gsap.killTweensOf([
          topRule,
          ...metaItems,
          ...headlineInners,
          copyEl,
          ...indexItems,
          formShell,
        ]);
        if (topRule) gsap.set(topRule, { scaleX: 1, clearProps: 'transform' });
        gsap.set(metaItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(headlineInners, { yPercent: 0, clearProps: 'transform,willChange' });
        if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        gsap.set(indexItems, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        if (formShell) gsap.set(formShell, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        entranceStateRef.current = 'completed';
      };

      completeEntranceRef.current = applyCompleted;

      const mm = gsap.matchMedia();

      mm.add(
        {
          standard: '(min-width: 1px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};

          if (
            reduceMotion ||
            prefersReducedMotion() ||
            entranceStateRef.current === 'completed' ||
            (section.contains(document.activeElement) && document.activeElement !== document.body)
          ) {
            applyCompleted();
            return;
          }

          if (topRule) gsap.set(topRule, { scaleX: 0, transformOrigin: 'left center' });
          gsap.set(metaItems, { opacity: 0, y: 12 });
          gsap.set(headlineInners, { yPercent: 108 });
          if (copyEl) gsap.set(copyEl, { opacity: 0, y: 14 });
          gsap.set(indexItems, { opacity: 0, y: 14 });
          if (formShell) gsap.set(formShell, { opacity: 0, y: 18 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              once: true,
              onEnter: () => {
                entranceStateRef.current = 'running';
                gsap.set(headlineInners, { willChange: 'transform' });
              },
            },
            onComplete: applyCompleted,
          });
          entranceTlRef.current = tl;

          if (topRule) {
            tl.to(topRule, { scaleX: 1, duration: 0.6, ease: MOTION.ease.architectural }, 0);
          }
          tl.to(
            metaItems,
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: MOTION.ease.architectural },
            0.06
          );
          tl.to(
            headlineInners,
            { yPercent: 0, duration: 0.72, stagger: 0.12, ease: MOTION.ease.architectural },
            0.12
          );
          if (copyEl) {
            tl.to(copyEl, { opacity: 1, y: 0, duration: 0.55, ease: MOTION.ease.architectural }, 0.36);
          }
          tl.to(
            indexItems,
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: MOTION.ease.architectural },
            0.38
          );
          if (formShell) {
            tl.to(
              formShell,
              { opacity: 1, y: 0, duration: 0.72, ease: MOTION.ease.architectural },
              0.46
            );
          }
        }
      );

      return () => {
        if (entranceStateRef.current === 'running') {
          entranceStateRef.current = 'completed';
        }
        entranceTlRef.current = null;
        completeEntranceRef.current = null;
        gsap.set(headlineInners, { clearProps: 'willChange' });
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  // Incoming Step Animation (Sequence C & D) + Progress Bar Interpolation
  useGSAP(
    () => {
      const stage = stepStageRef.current;
      const progressEl = progressFillRef.current;
      const targetScale = submissionResult ? 1 : step / 3;

      if (progressEl) {
        gsap.killTweensOf(progressEl);
        if (prefersReducedMotion()) {
          gsap.set(progressEl, { scaleX: targetScale });
        } else {
          gsap.to(progressEl, {
            scaleX: targetScale,
            duration: 0.44,
            ease: MOTION.ease.architectural,
          });
        }
      }

      const pending = pendingInRef.current;
      if (!pending || pending.txId !== transitionIdRef.current || !stage) {
        return;
      }
      pendingInRef.current = null;

      const animTargets = Array.from(stage.querySelectorAll<HTMLElement>('.ci-field-anim'));
      gsap.killTweensOf([stage, ...animTargets]);

      const finalizeIncoming = () => {
        if (pending.txId !== transitionIdRef.current) return;
        stage.style.minHeight = '';
        gsap.set([stage, ...animTargets], { clearProps: 'transform,opacity' });
        activeStepTlRef.current = null;
        getLenis()?.resize();
        ScrollTrigger.refresh();

        const userFocusedInside =
          stage.contains(document.activeElement) &&
          document.activeElement !== stepHeadingRef.current;

        if (!userFocusedInside) {
          if (pending.focusMode === 'error') {
            focusFirstInvalid(pending.errors, pending.targetStep);
          } else if (pending.focusMode === 'heading') {
            stepHeadingRef.current?.focus({ preventScroll: true });
          }
        }
      };

      if (prefersReducedMotion()) {
        finalizeIncoming();
        return;
      }

      const yIn = pending.dir === 'forward' ? 18 : -18;
      const tl = gsap.timeline({ onComplete: finalizeIncoming });
      activeStepTlRef.current = tl;

      tl.fromTo(
        stage,
        { opacity: 0, y: yIn },
        { opacity: 1, y: 0, duration: 0.44, ease: MOTION.ease.architectural },
        0
      );

      if (animTargets.length > 0) {
        tl.fromTo(
          animTargets,
          { opacity: 0, y: pending.dir === 'forward' ? 10 : -10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.04,
            ease: MOTION.ease.architectural,
          },
          0.04
        );
      }

      return () => {
        if (activeStepTlRef.current === tl) {
          tl.kill();
          activeStepTlRef.current = null;
        }
      };
    },
    { scope: sectionRef, dependencies: [step, submissionResult] }
  );

  // Coordinated Exit (0.16s) -> State Handoff -> Incoming (0.44s) = ~0.60s
  const startStepTransition = (
    targetStep: InquiryStep,
    dir: 'forward' | 'backward',
    focusMode: 'heading' | 'error' | 'none',
    nextErrors: InquiryFieldErrors = {},
    nextSubmission: SubmissionResult | null = null,
    announcement = `Step ${targetStep} of 3.`
  ) => {
    const txId = ++transitionIdRef.current;

    if (activeStepTlRef.current) {
      activeStepTlRef.current.kill();
      activeStepTlRef.current = null;
    }

    const stage = stepStageRef.current;
    if (stage) {
      gsap.killTweensOf(stage);
      gsap.killTweensOf(stage.querySelectorAll('.ci-field-anim'));
    }

    const commitState = () => {
      if (txId !== transitionIdRef.current) return;
      pendingInRef.current = {
        txId,
        dir,
        focusMode,
        errors: nextErrors,
        targetStep,
      };
      setErrors(nextErrors);
      setSubmissionResult(nextSubmission);
      setStep(targetStep);
      if (!nextSubmission && targetStep > maxReachedStep) {
        setMaxReachedStep(targetStep);
      }
      setLiveAnnouncement(announcement);
    };

    if (prefersReducedMotion() || !stage) {
      commitState();
      return;
    }

    stage.style.minHeight = `${stage.offsetHeight}px`;
    const exitTl = gsap.timeline({ onComplete: commitState });
    activeStepTlRef.current = exitTl;

    exitTl.to(stage, {
      opacity: 0,
      y: dir === 'forward' ? -14 : 14,
      duration: 0.16,
      ease: 'power2.in',
    });
  };

  // Centralized navigation with validation across all preceding steps
  const navigateToStep = (requestedStep: InquiryStep) => {
    if (requestedStep === step && !submissionResult) return;

    if (requestedStep > step) {
      const invalid = getFirstInvalidStep(formData, (requestedStep - 1) as InquiryStep);
      if (invalid) {
        if (invalid.step === step && !submissionResult) {
          setErrors(invalid.errors);
          setLiveAnnouncement('Please complete the required fields before continuing.');
          focusFirstInvalid(invalid.errors, step);
        } else {
          startStepTransition(
            invalid.step,
            invalid.step < step ? 'backward' : 'forward',
            'error',
            invalid.errors,
            null,
            `Please complete required fields in Step ${invalid.step}.`
          );
        }
        return;
      }
    }

    startStepTransition(
      requestedStep,
      requestedStep < step || Boolean(submissionResult) ? 'backward' : 'forward',
      'heading'
    );
  };

  const handleContinue = () => {
    if (step < 3) {
      navigateToStep((step + 1) as InquiryStep);
    }
  };

  const handleBack = () => {
    if (submissionResult) {
      startStepTransition(3, 'backward', 'heading', {}, null, 'Step 3 of 3.');
      return;
    }
    if (step > 1) {
      navigateToStep((step - 1) as InquiryStep);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) {
      handleContinue();
      return;
    }
    if (isSubmitting) return;

    const invalid = getFirstInvalidStep(formData, 3);
    if (invalid) {
      if (invalid.step === step) {
        setErrors(invalid.errors);
        setLiveAnnouncement('Please check your contact information for validation errors.');
        focusFirstInvalid(invalid.errors, 3);
      } else {
        startStepTransition(
          invalid.step,
          'backward',
          'error',
          invalid.errors,
          null,
          `Validation required in Step ${invalid.step}.`
        );
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await submitProjectInquiry(formData);
      startStepTransition(3, 'forward', 'heading', {}, result, result.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPrototype = () => {
    setFormData(INITIAL_INQUIRY_DATA);
    setMaxReachedStep(1);
    startStepTransition(1, 'backward', 'heading', {}, null, 'Inquiry reset to Step 1 of 3.');
  };

  return (
    <section
      id="project-inquiry"
      ref={sectionRef}
      className="contact-inquiry"
      aria-labelledby="contact-inquiry-heading"
      onFocus={handleFocusWithin}
    >
      <div className="container">
        {/* Section Opening Registration */}
        <header className="ci-open">
          <div className="ci-open__meta-row">
            <span className="ci-open__meta-item ci-open__meta-index">
              <span className="ci-open__meta-dot" aria-hidden="true" />
              02 / PROJECT INQUIRY
            </span>
            <span className="ci-open__meta-item ci-open__meta-tag">
              FROM CONVERSATION TO CONSTRUCTION
            </span>
          </div>
          <div className="ci-open__rule" aria-hidden="true" />
        </header>

        {/* Asymmetric Editorial Grid */}
        <div className="ci-layout">
          {/* Left — Consultation Introduction & Step Index */}
          <aside className="ci-sidebar">
            <h2 id="contact-inquiry-heading" className="ci-open__headline">
              <span className="ci-open__headline-line">
                <span className="ci-open__headline-inner">Tell us what</span>
              </span>
              <span className="ci-open__headline-line">
                <span className="ci-open__headline-inner ci-open__headline-inner--accent">
                  you envision.
                </span>
              </span>
            </h2>

            <p className="ci-open__copy">
              Share a little about your project. Together, we can explore the possibilities and
              define the next steps.
            </p>

            <nav className="ci-index" aria-label="Inquiry steps">
              <ol className="ci-index__list">
                {STEP_INDEX_ITEMS.map((item) => {
                  const isActive = !submissionResult && step === item.step;
                  const allPrecedingValid =
                    item.step === 1 ||
                    getFirstInvalidStep(formData, (item.step - 1) as InquiryStep) === null;
                  const isCompleted =
                    (Boolean(submissionResult) || (item.step <= maxReachedStep && item.step !== step)) &&
                    isStepValid(item.step, formData) &&
                    allPrecedingValid;
                  const canNavigate =
                    !submissionResult &&
                    item.step !== step &&
                    (item.step < step || item.step <= maxReachedStep);

                  return (
                    <li
                      key={item.step}
                      className={`ci-index__item${isActive ? ' is-active' : ''}${
                        isCompleted ? ' is-completed' : ''
                      }`}
                    >
                      {canNavigate ? (
                        <button
                          type="button"
                          className="ci-index__btn"
                          onClick={() => navigateToStep(item.step)}
                        >
                          <span className="ci-index__num">{item.num}</span>
                          <span className="ci-index__sep" aria-hidden="true">
                            —
                          </span>
                          <span className="ci-index__label">{item.label}</span>
                        </button>
                      ) : (
                        <span
                          className="ci-index__btn ci-index__btn--static"
                          aria-current={isActive ? 'step' : undefined}
                        >
                          <span className="ci-index__num">{item.num}</span>
                          <span className="ci-index__sep" aria-hidden="true">
                            —
                          </span>
                          <span className="ci-index__label">{item.label}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>

          {/* Right — Open Borderless Briefing Form */}
          <div className="ci-form-shell">
            <div className="ci-progress">
              <div className="ci-progress__meta">
                <span className="ci-progress__step">
                  {submissionResult ? 'BRIEFING PREVIEW' : `STEP 0${step} / 03`}
                </span>
                <span className="ci-progress__total">
                  {submissionResult
                    ? 'PROTOTYPE STATE'
                    : STEP_INDEX_ITEMS[step - 1].label.toUpperCase()}
                </span>
              </div>
              <div className="ci-progress__rail" aria-hidden="true">
                <span ref={progressFillRef} className="ci-progress__fill" />
              </div>
            </div>

            <div className="visually-hidden" aria-live="polite" aria-atomic="true">
              {liveAnnouncement}
            </div>

            <form className="ci-form" onSubmit={handleSubmit} noValidate>
              <div ref={stepStageRef} className="ci-step-stage">
                {/* STEP 01 — YOUR PROJECT */}
                {step === 1 && !submissionResult && (
                  <div className="ci-step">
                    <h3
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="ci-step__heading ci-field-anim"
                    >
                      What are you planning to build?
                    </h3>

                    <fieldset
                      className="ci-fieldset ci-field-anim"
                      aria-describedby={errors.projectType ? 'ci-err-projectType' : undefined}
                    >
                      <legend className="visually-hidden">
                        Select your project type (required)
                      </legend>

                      <div className="ci-radio-list">
                        {PROJECT_TYPES.map((item, idx) => {
                          const checked = formData.projectType === item.value;
                          const inputId = `ci-type-${item.num}`;
                          return (
                            <label
                              key={item.value}
                              htmlFor={inputId}
                              className={`ci-radio-row${checked ? ' is-selected' : ''}`}
                            >
                              <input
                                ref={idx === 0 ? firstRadioRef : undefined}
                                id={inputId}
                                type="radio"
                                name="projectType"
                                value={item.value}
                                checked={checked}
                                aria-invalid={Boolean(errors.projectType)}
                                onChange={() => {
                                  setFormData((prev) => ({ ...prev, projectType: item.value }));
                                  if (errors.projectType) {
                                    setErrors((prev) => ({ ...prev, projectType: undefined }));
                                  }
                                }}
                                className="ci-radio-row__input"
                              />
                              <span className="ci-radio-row__num">{item.num}</span>
                              <span className="ci-radio-row__label">{item.label}</span>
                              <span className="ci-radio-row__indicator" aria-hidden="true" />
                            </label>
                          );
                        })}
                      </div>

                      {errors.projectType && (
                        <p id="ci-err-projectType" className="ci-error" role="alert">
                          {errors.projectType}
                        </p>
                      )}
                    </fieldset>

                    <div className="ci-actions ci-field-anim">
                      <button
                        type="button"
                        className="ci-btn ci-btn--primary"
                        onClick={handleContinue}
                      >
                        <span>Continue</span>
                        <span className="ci-btn__arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 02 — PROJECT DETAILS */}
                {step === 2 && !submissionResult && (
                  <div className="ci-step">
                    <h3
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="ci-step__heading ci-field-anim"
                    >
                      Tell us a little more.
                    </h3>

                    <div className="ci-fields">
                      <div className="ci-field ci-field-anim">
                        <label htmlFor="ci-location" className="ci-label">
                          Project location <span className="ci-req">(Required)</span>
                        </label>
                        <input
                          ref={locationInputRef}
                          id="ci-location"
                          name="location"
                          type="text"
                          required
                          autoComplete="address-level2"
                          placeholder="City or project location"
                          value={formData.location}
                          aria-invalid={Boolean(errors.location)}
                          aria-describedby={errors.location ? 'ci-err-location' : undefined}
                          onChange={(e) => {
                            setFormData((prev) => ({ ...prev, location: e.target.value }));
                            if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
                          }}
                          className="ci-input"
                        />
                        {errors.location && (
                          <p id="ci-err-location" className="ci-error" role="alert">
                            {errors.location}
                          </p>
                        )}
                      </div>

                      <div className="ci-field-row ci-field-anim">
                        <div className="ci-field">
                          <label htmlFor="ci-stage" className="ci-label">
                            Current project stage <span className="ci-req">(Required)</span>
                          </label>
                          <select
                            ref={stageSelectRef}
                            id="ci-stage"
                            name="stage"
                            required
                            value={formData.stage}
                            aria-invalid={Boolean(errors.stage)}
                            aria-describedby={errors.stage ? 'ci-err-stage' : undefined}
                            onChange={(e) => {
                              setFormData((prev) => ({ ...prev, stage: e.target.value }));
                              if (errors.stage) setErrors((prev) => ({ ...prev, stage: undefined }));
                            }}
                            className="ci-select"
                          >
                            <option value="">Select current stage</option>
                            {PROJECT_STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          {errors.stage && (
                            <p id="ci-err-stage" className="ci-error" role="alert">
                              {errors.stage}
                            </p>
                          )}
                        </div>

                        <div className="ci-field">
                          <label htmlFor="ci-timeline" className="ci-label">
                            Estimated timeline <span className="ci-opt">(Optional)</span>
                          </label>
                          <select
                            id="ci-timeline"
                            name="timeline"
                            value={formData.timeline}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, timeline: e.target.value }))
                            }
                            className="ci-select"
                          >
                            <option value="">Select estimated timeline</option>
                            {TIMELINE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="ci-field ci-field-anim">
                        <label htmlFor="ci-brief" className="ci-label">
                          Project brief <span className="ci-opt">(Optional)</span>
                        </label>
                        <textarea
                          id="ci-brief"
                          name="brief"
                          rows={4}
                          placeholder="Tell us about your vision, requirements or anything we should know."
                          value={formData.brief}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, brief: e.target.value }))
                          }
                          className="ci-textarea"
                        />
                      </div>
                    </div>

                    <div className="ci-actions ci-actions--split ci-field-anim">
                      <button
                        type="button"
                        className="ci-btn ci-btn--secondary"
                        onClick={handleBack}
                      >
                        <span className="ci-btn__arrow" aria-hidden="true">
                          ←
                        </span>
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        className="ci-btn ci-btn--primary"
                        onClick={handleContinue}
                      >
                        <span>Continue</span>
                        <span className="ci-btn__arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 03 — YOUR INFORMATION */}
                {step === 3 && !submissionResult && (
                  <div className="ci-step">
                    <h3
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="ci-step__heading ci-field-anim"
                    >
                      Let&apos;s get to know you.
                    </h3>

                    <div className="ci-fields">
                      <div className="ci-field-row ci-field-anim">
                        <div className="ci-field">
                          <label htmlFor="ci-fullName" className="ci-label">
                            Full name <span className="ci-req">(Required)</span>
                          </label>
                          <input
                            ref={nameInputRef}
                            id="ci-fullName"
                            name="fullName"
                            type="text"
                            required
                            autoComplete="name"
                            placeholder="Your full name"
                            value={formData.fullName}
                            aria-invalid={Boolean(errors.fullName)}
                            aria-describedby={errors.fullName ? 'ci-err-fullName' : undefined}
                            onChange={(e) => {
                              setFormData((prev) => ({ ...prev, fullName: e.target.value }));
                              if (errors.fullName)
                                setErrors((prev) => ({ ...prev, fullName: undefined }));
                            }}
                            className="ci-input"
                          />
                          {errors.fullName && (
                            <p id="ci-err-fullName" className="ci-error" role="alert">
                              {errors.fullName}
                            </p>
                          )}
                        </div>

                        <div className="ci-field">
                          <label htmlFor="ci-email" className="ci-label">
                            Email address <span className="ci-req">(Required)</span>
                          </label>
                          <input
                            ref={emailInputRef}
                            id="ci-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="name@example.com"
                            value={formData.email}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'ci-err-email' : undefined}
                            onChange={(e) => {
                              setFormData((prev) => ({ ...prev, email: e.target.value }));
                              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                            }}
                            className="ci-input"
                          />
                          {errors.email && (
                            <p id="ci-err-email" className="ci-error" role="alert">
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="ci-field-row ci-field-anim">
                        <div className="ci-field">
                          <label htmlFor="ci-phone" className="ci-label">
                            Phone number <span className="ci-opt">(Optional)</span>
                          </label>
                          <input
                            ref={phoneInputRef}
                            id="ci-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="+91 00000 00000"
                            value={formData.phone}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? 'ci-err-phone' : undefined}
                            onChange={(e) => {
                              setFormData((prev) => ({ ...prev, phone: e.target.value }));
                              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                            }}
                            className="ci-input"
                          />
                          {errors.phone && (
                            <p id="ci-err-phone" className="ci-error" role="alert">
                              {errors.phone}
                            </p>
                          )}
                        </div>

                        <div className="ci-field">
                          <label htmlFor="ci-company" className="ci-label">
                            Company or organization <span className="ci-opt">(Optional)</span>
                          </label>
                          <input
                            id="ci-company"
                            name="company"
                            type="text"
                            autoComplete="organization"
                            placeholder="Company or organization"
                            value={formData.company}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, company: e.target.value }))
                            }
                            className="ci-input"
                          />
                        </div>
                      </div>

                      <div className="ci-summary ci-field-anim">
                        <div className="ci-summary__header">
                          <span className="ci-summary__title">BRIEFING SUMMARY</span>
                          <div className="ci-summary__edits">
                            <button
                              type="button"
                              className="ci-summary__edit"
                              onClick={() => navigateToStep(1)}
                            >
                              Edit Project
                            </button>
                            <button
                              type="button"
                              className="ci-summary__edit"
                              onClick={() => navigateToStep(2)}
                            >
                              Edit Details
                            </button>
                          </div>
                        </div>

                        <dl className="ci-summary__grid">
                          <div>
                            <dt>Project Type</dt>
                            <dd>{formData.projectType || '—'}</dd>
                          </div>
                          <div>
                            <dt>Location</dt>
                            <dd>{formData.location || '—'}</dd>
                          </div>
                          <div>
                            <dt>Stage</dt>
                            <dd>{formData.stage || '—'}</dd>
                          </div>
                          <div>
                            <dt>Timeline</dt>
                            <dd>{formData.timeline || 'Not specified'}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <p className="ci-prototype-note ci-field-anim">
                      Prototype notice: Live inquiry submission is not yet connected to a backend
                      endpoint. Previewing generates a local summary without transmitting data.
                    </p>

                    <div className="ci-actions ci-actions--split ci-field-anim">
                      <button
                        type="button"
                        className="ci-btn ci-btn--secondary"
                        onClick={handleBack}
                      >
                        <span className="ci-btn__arrow" aria-hidden="true">
                          ←
                        </span>
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="ci-btn ci-btn--primary"
                        disabled={isSubmitting}
                      >
                        <span>{isSubmitting ? 'Preparing Preview...' : 'Preview Project Inquiry'}</span>
                        <span className="ci-btn__arrow" aria-hidden="true">
                          ↗
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* PROTOTYPE SUBMISSION PREVIEW STATE */}
                {submissionResult && (
                  <div className="ci-step ci-submitted">
                    <span className="ci-submitted__tag ci-field-anim">
                      PROTOTYPE PREVIEW — NOT TRANSMITTED
                    </span>
                    <h3
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="ci-step__heading ci-field-anim"
                    >
                      Briefing ready for review.
                    </h3>
                    <p className="ci-submitted__notice ci-field-anim" role="status">
                      {submissionResult.message}
                    </p>

                    <dl className="ci-summary__grid ci-submitted__dl ci-field-anim">
                      <div>
                        <dt>Project Type</dt>
                        <dd>{formData.projectType}</dd>
                      </div>
                      <div>
                        <dt>Location</dt>
                        <dd>{formData.location}</dd>
                      </div>
                      <div>
                        <dt>Stage</dt>
                        <dd>{formData.stage}</dd>
                      </div>
                      {formData.timeline && (
                        <div>
                          <dt>Timeline</dt>
                          <dd>{formData.timeline}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Contact</dt>
                        <dd>
                          {formData.fullName} ({formData.email})
                        </dd>
                      </div>
                      {formData.phone.trim() && (
                        <div>
                          <dt>Phone</dt>
                          <dd>{formData.phone}</dd>
                        </div>
                      )}
                      {formData.company.trim() && (
                        <div>
                          <dt>Organization</dt>
                          <dd>{formData.company}</dd>
                        </div>
                      )}
                      {formData.brief.trim() && (
                        <div className="ci-summary__full">
                          <dt>Project Brief</dt>
                          <dd>{formData.brief}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="ci-actions ci-actions--split ci-field-anim">
                      <button
                        type="button"
                        className="ci-btn ci-btn--secondary"
                        onClick={handleBack}
                      >
                        <span className="ci-btn__arrow" aria-hidden="true">
                          ←
                        </span>
                        <span>Edit Brief</span>
                      </button>

                      <button
                        type="button"
                        className="ci-btn ci-btn--primary"
                        onClick={handleResetPrototype}
                      >
                        <span>Start a New Brief</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
