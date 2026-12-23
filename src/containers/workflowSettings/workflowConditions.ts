import { IClinicalWorkflow, ICondition } from '../../services/workflowSettingsAPI';

/** Gender values stored on a rule and what the page shows for them. */
export const GENDERS: { value: string; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'Other', label: 'Other' },
  { value: 'both', label: 'Both' }
];

/** 168 -> '14 y', 25 -> '2 y 1 m', 6 -> '6 m'; shown next to an age box, which is in months. */
export const yearsMonths = (months: unknown): string => {
  if (typeof months !== 'number') return '';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years ? `${years} y` : '', rest || !years ? `${rest} m` : ''].filter(Boolean).join(' ');
};

/** What the member sees on the Assessment screen for each workflow; the workflow's own name is the fallback. */
const TILE_NAMES: Record<string, string> = {
  rmnch: 'RMNCH (shown as Child Health, ANC or PNC)',
  family_planning: 'Family Planning',
  pwProfile: 'Pregnant Women Registration',
  pregnancyOutcome: 'Pregnancy Outcome',
  ncd: 'NCD',
  eye_care: 'Eye Care',
  cataract: 'Cataract',
  other_services: 'Communicable Diseases'
};

export const tileTitle = (w: IClinicalWorkflow): string => TILE_NAMES[w.workflowName] ?? w.name;

/** Notes where the rules alone do not tell the whole story; the app logic that adds to them is in the app code. */
const NOTES: Record<string, string> = {
  rmnch:
    'One tile that the app shows as Child Health, ANC or PNC. These rules only decide who is eligible: the app picks the version from the member\u2019s age and pregnancy record, and treats children up to 24 months as Child Health, so a longer child range has no effect.',
  ncd_360: 'Not a tile: it switches NCD 360 features on or off, so it has no age or gender rules.'
};

export const workflowNote = (w: IClinicalWorkflow): string | undefined => NOTES[w.workflowName];

const WHO: Record<string, string> = {
  male: 'Men and boys',
  female: 'Women and girls',
  other: 'Other',
  both: 'Everyone'
};

/** A rule in words, for the line next to its boxes: 'Women and girls, 14 y to under 55 y 1 m'. */
export const describeRule = (rule: ICondition): string => {
  const who =
    (typeof rule.gender === 'string' && WHO[rule.gender.toLowerCase()]) || 'No gender set, so not shown to any member';
  const min = typeof rule.minAge === 'number' && rule.minAge > 0 ? yearsMonths(rule.minAge) : '';
  const max = typeof rule.maxAge === 'number' ? yearsMonths(rule.maxAge) : '';
  let ages = 'all ages';
  if (min && max) ages = `${min} to under ${max}`;
  else if (min) ages = `${min} and over`;
  else if (max) ages = `under ${max}`;
  return `${who}, ${ages}`;
};

/** The workflows an admin can edit: active community ones. Legacy and non-community workflows are left out. */
export const editable = (workflows: IClinicalWorkflow[]): IClinicalWorkflow[] =>
  workflows.filter((w) => w.active && w.appTypes?.includes('COMMUNITY'));

/** '' -> null (no limit); '12' -> 12; anything else is kept as typed so the server's message names it. */
export const toAge = (text: string): number | string | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
};

/** A blank select becomes null so the key is cleared; other keys on the rule (category, groupName) are kept. */
export const setField = (rules: ICondition[], index: number, key: keyof ICondition, value: unknown): ICondition[] =>
  rules.map((rule, i) => (i === index ? { ...rule, [key]: value === '' ? null : value } : rule));

export const addRule = (rules: ICondition[]): ICondition[] => [...rules, { moduleType: 'assessment' }];

/** Adds the given rule (for a workflow page row that needs a sub-module on it). */
export const addRuleWith = (rules: ICondition[], rule: ICondition): ICondition[] => [...rules, rule];

export const removeRule = (rules: ICondition[], index: number): ICondition[] => rules.filter((_, i) => i !== index);
