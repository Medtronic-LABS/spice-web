import { jsonCopy } from '../../utils/jsonCopy';
// UHIS-3410: helpers for the visit rules editor. Values are typed as text; whole numbers become numbers and anything
// else is kept as typed, so the server (which owns the ranges) rejects it with its own message.

export type Rules = Record<string, any>;

export interface IBand {
  fromMonth: unknown;
  toMonth: unknown;
  nextAtMonth: unknown;
}

/** What each workflow's rules are called on the page. */
export const RULE_WORKFLOW_TITLES: Record<string, string> = {
  rmnch: 'RMNCH: ANC, PNC and Child Health visits',
  pwProfile: 'Pregnant Women Registration'
};

/** Blank stays blank (the server rejects it); digits become a number; other text is kept as typed. */
export const toWhole = (text: string): number | string => {
  const trimmed = text.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : text;
};

/** The rules in force: every stored rule, and the default for any that is not stored. */
export const effectiveRules = (stored: Rules, defaults: Rules): Rules => ({
  ...structuredCloneJson(defaults),
  ...structuredCloneJson(stored)
});

const structuredCloneJson = (value: Rules): Rules => jsonCopy(value || {});

export const setRule = (rules: Rules, key: string, text: string): Rules => ({ ...rules, [key]: toWhole(text) });

export const setAncWait = (rules: Rules, key: 'normal' | 'highRisk', text: string): Rules => ({
  ...rules,
  ancRevisitDays: { ...rules.ancRevisitDays, [key]: toWhole(text) }
});

export const setBand = (rules: Rules, index: number, key: keyof IBand, text: string): Rules => ({
  ...rules,
  childVisitSchedule: (rules.childVisitSchedule || []).map((band: IBand, i: number) =>
    i === index ? { ...band, [key]: toWhole(text) } : band
  )
});

/** A new band starts after the last one ends; the admin fills in the rest. */
export const addBand = (rules: Rules): Rules => {
  const bands: IBand[] = rules.childVisitSchedule || [];
  const last = bands.at(-1);
  const from = last && typeof last.toMonth === 'number' ? last.toMonth + 1 : 0;
  return { ...rules, childVisitSchedule: [...bands, { fromMonth: from, toMonth: from, nextAtMonth: from + 1 }] };
};

export const removeBand = (rules: Rules, index: number): Rules => ({
  ...rules,
  childVisitSchedule: (rules.childVisitSchedule || []).filter((_: IBand, i: number) => i !== index)
});

/** One line per band for the "what this does" text: "A child aged 0 to 4 months is next due at month 5." */
export const describeBand = (band: IBand): string => {
  const { fromMonth, toMonth, nextAtMonth } = band;
  if ([fromMonth, toMonth, nextAtMonth].some((v) => typeof v !== 'number')) {
    return '';
  }
  const age = fromMonth === toMonth ? `${fromMonth} months` : `${fromMonth} to ${toMonth} months`;
  return `A child aged ${age} is next due at month ${nextAtMonth}.`;
};
