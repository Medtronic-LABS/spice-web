import { ICondition } from '../../services/workflowSettingsAPI';
import { describeRule } from '../workflowSettings/workflowConditions';

// UHIS-3424 (WB1-5): helpers for step 1 of the workflow page. Eligibility rules are stored per clinical workflow, and the
// RMNCH workflow serves three of our rows (ANC, PNC, Child health visit), so each row shows only the rules that apply to it.

interface IScope {
  /** Sub-modules whose rules belong to the row. */
  subModules: string[];
  /** Whether a rule with no sub-module belongs to the row too. */
  includeUnscoped: boolean;
}

const SCOPES: Record<string, IScope> = {
  anc: { subModules: ['anc'], includeUnscoped: true },
  pnc: { subModules: ['pncMother'], includeUnscoped: true },
  child: { subModules: ['childhoodVisit', 'pncChild'], includeUnscoped: false }
};

/** Whether an eligibility rule applies to the row; every rule applies to a row of a workflow that has one row only. */
export const ruleAppliesToRow = (rule: ICondition, rowKey: string): boolean => {
  const scope = SCOPES[rowKey];
  if (!scope) {
    return true;
  }
  return rule.subModule ? scope.subModules.includes(rule.subModule) : scope.includeUnscoped;
};

/** The rules of the row with their place in the workflow's full list, so an edit goes back to the right rule. */
export const rowRules = (all: ICondition[], rowKey: string): { rule: ICondition; index: number }[] =>
  all.map((rule, index) => ({ rule, index })).filter(({ rule }) => ruleAppliesToRow(rule, rowKey));

/** A new rule for the row: the child row's rules carry the child sub-module, the others none. */
export const newRuleFor = (rowKey: string): ICondition => ({
  moduleType: 'assessment',
  ...(rowKey === 'child' ? { subModule: 'childhoodVisit' } : {})
});

/** The rows that share their unscoped eligibility rule with another row. */
export const SHARED_WITH: Record<string, string> = { anc: 'Postnatal care', pnc: 'Antenatal care' };

/** The prototype's sentence, for the rules of one row. */
export const eligibilitySentence = (rules: ICondition[]): string =>
  rules.length
    ? `Health workers see this workflow for patients where: ${rules.map(describeRule).join('; or ')}.`
    : 'Health workers see this workflow for every patient.';

/** Visit rules (P3-18) a row shows under Follow-up: the workflow whose manifest holds them, and which of them. */
export const FOLLOW_UP: Record<string, { workflow: string; keys: string[] }> = {
  anc: { workflow: 'rmnch', keys: ['ancRevisitDays', 'postnatalWindowDays', 'overdueGraceDays'] },
  pnc: { workflow: 'rmnch', keys: ['postnatalWindowDays', 'overdueGraceDays'] },
  child: { workflow: 'rmnch', keys: ['childVisitSchedule'] },
  'pw-registration': { workflow: 'pwProfile', keys: ['lmpThresholdDays'] }
};

/**
 * Rules the app applies for a workflow on top of the editable ones above, in words. Written by hand from the app code
 * (MetaRepository, PregnancyCohortRules, ServiceFilterConditions); check it against the code when those change.
 */
export const BUILT_IN_RULES: Record<string, string[]> = {
  anc: [
    'ANC opens for a woman whose pregnancy is active: a last menstrual period is recorded, no delivery or abortion is recorded, and her due date is not more than the overdue grace days ago.',
    'It opens once she is at least the LMP threshold days past her last menstrual period.',
    'After an ANC visit the tile stays closed for the ANC revisit days, a shorter time after a visit that was flagged high risk.'
  ],
  pnc: [
    'PNC opens for a mother who delivered within the postnatal window.',
    'After a PNC visit the tile stays closed for the rest of that day.'
  ],
  child: [
    'The child health visit is for the age range in the eligibility rule above.',
    'For a child under 42 days old, the tile closes for a day after a visit. From 42 days old, a visit in the last 15 days shows "next visit unavailable".',
    'The next visit date follows the child visit schedule under Follow-up; a child older than the last band gets none.'
  ],
  'pw-registration': [
    'Registration is blocked if it was already recorded today, once the pregnancy is past the postnatal window counted from the last menstrual period, or while the mother is within the postnatal window after delivery.',
    'A last menstrual period less than the LMP threshold days ago counts as too early: the health risk screening is not asked.'
  ],
  'pregnancy-outcome': [
    'Blocked if an outcome was already recorded today, or while the mother is within the postnatal window after delivery.'
  ],
  'family-planning': [
    'Blocked if a family planning service was recorded in the last 15 days, or while the woman is pregnant: more than the postnatal window since her last menstrual period with no delivery recorded.',
    'The service-recipient list is married women aged 14 to 50 who are not in an active pregnancy.'
  ],
  ncd: ['At most 2 NCD services a day, at least 2 hours apart.'],
  'eye-care': ['At most 2 eye care services a day.'],
  cataract: ['At most 2 cataract services a day.']
};
