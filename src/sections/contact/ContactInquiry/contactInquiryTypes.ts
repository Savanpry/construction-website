export type InquiryStep = 1 | 2 | 3;

export type ProjectTypeOption =
  | 'Residential'
  | 'Commercial'
  | 'Institutional'
  | 'Industrial'
  | 'Something else';

export interface ProjectTypeItem {
  num: string;
  value: ProjectTypeOption;
  label: string;
}

export const PROJECT_TYPES: readonly ProjectTypeItem[] = [
  { num: '01', value: 'Residential', label: 'Residential' },
  { num: '02', value: 'Commercial', label: 'Commercial' },
  { num: '03', value: 'Institutional', label: 'Institutional' },
  { num: '04', value: 'Industrial', label: 'Industrial' },
  { num: '05', value: 'Something else', label: 'Something else' },
] as const;

export const PROJECT_STAGES = [
  'Exploring an idea.',
  'Planning and design.',
  'Ready for construction.',
  'Existing project or renovation.',
  'Not sure yet.',
] as const;

export const TIMELINE_OPTIONS = [
  'Within 3 months.',
  '3–6 months.',
  '6–12 months.',
  'More than 12 months.',
  'Still exploring.',
] as const;

export interface ContactInquiryData {
  projectType: ProjectTypeOption | '';
  location: string;
  stage: string;
  timeline: string;
  brief: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
}

export type InquiryFieldErrors = Partial<Record<keyof ContactInquiryData, string>>;

export const INITIAL_INQUIRY_DATA: ContactInquiryData = {
  projectType: '',
  location: '',
  stage: '',
  timeline: '',
  brief: '',
  fullName: '',
  email: '',
  phone: '',
  company: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_CHARS = /^[+\d\s().-]+$/;

export function validateStep(step: InquiryStep, data: ContactInquiryData): InquiryFieldErrors {
  const errors: InquiryFieldErrors = {};

  if (step === 1) {
    if (!data.projectType) {
      errors.projectType = 'Please select a project type to continue.';
    }
    return errors;
  }

  if (step === 2) {
    if (!data.location.trim()) {
      errors.location = 'Please enter a city or project location.';
    }
    if (!data.stage.trim()) {
      errors.stage = 'Please select your current project stage.';
    }
    return errors;
  }

  if (!data.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  }
  const trimmedEmail = data.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  const trimmedPhone = data.phone.trim();
  if (trimmedPhone) {
    const digits = trimmedPhone.replace(/\D/g, '');
    if (!PHONE_ALLOWED_CHARS.test(trimmedPhone) || digits.length < 7 || digits.length > 20) {
      errors.phone = 'Please enter a valid telephone number (7–20 digits).';
    }
  }
  return errors;
}

export function isStepValid(step: InquiryStep, data: ContactInquiryData): boolean {
  return Object.keys(validateStep(step, data)).length === 0;
}

export function getFirstInvalidStep(
  data: ContactInquiryData,
  maxStepToCheck: InquiryStep
): { step: InquiryStep; errors: InquiryFieldErrors } | null {
  for (let s = 1; s <= maxStepToCheck; s += 1) {
    const stepNum = s as InquiryStep;
    const stepErrors = validateStep(stepNum, data);
    if (Object.keys(stepErrors).length > 0) {
      return { step: stepNum, errors: stepErrors };
    }
  }
  return null;
}

export interface SubmissionResult {
  mode: 'prototype';
  transmitted: false;
  message: string;
}

/**
 * Typed submission boundary for future backend integration.
 * In prototype mode, no data is transmitted, persisted, or logged.
 */
export async function submitProjectInquiry(
  _data: ContactInquiryData
): Promise<SubmissionResult> {
  return {
    mode: 'prototype',
    transmitted: false,
    message:
      'Prototype preview only — this inquiry has not been sent. Live inquiry submission is not yet connected to a backend service.',
  };
}
