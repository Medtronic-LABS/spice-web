import { SEEDED_ROWS } from '../../../tests/mockData/workflowCatalogConstants';
import { appRules, needsValues, valuesOf } from '../appRuleTexts';

const list = (rules = {}) => [
  {
    workflow: 'rmnch',
    rules,
    defaults: {
      ancRevisitDays: { normal: 15, highRisk: 1 },
      childVisitSchedule: [{ fromMonth: 0, toMonth: 4, nextAtMonth: 5 }],
      postnatalWindowDays: 42,
      overdueGraceDays: 45
    }
  },
  { workflow: 'pwProfile', rules: {}, defaults: { lmpThresholdDays: 42 } }
];

/** Bangladesh's App rules texts, as the workflow_catalog table has them. */
const textsOf = (key: string) => SEEDED_ROWS.find((row) => row.key === key)?.appRules || [];

describe('appRules (PRD V1 AC-04): the workflow_catalog texts with the values in force', () => {
  it('fills in the ANC day counts', () => {
    const rules = appRules(textsOf('anc'), valuesOf(list())) as string[];
    expect(rules).toHaveLength(3);
    expect(rules[0]).toContain('not more than 45 days ago');
    expect(rules[1]).toContain('at least 42 days');
    expect(rules[2]).toBe('Hidden for 15 days after an ANC visit, or 1 day if that visit was high-risk.');
  });

  it('uses a stored value before the default', () => {
    const values = valuesOf(list({ ancRevisitDays: { normal: 20, highRisk: 2 } }));
    expect((appRules(textsOf('anc'), values) as string[])[2]).toBe(
      'Hidden for 20 days after an ANC visit, or 2 days if that visit was high-risk.'
    );
  });

  it('lists the child visit schedule band by band', () => {
    expect(appRules(textsOf('child'), valuesOf(list()))).toEqual([
      'Under 42 days old: hidden for the rest of the day after a visit.',
      'From 42 days old: after a visit, the next one cannot be opened for 15 days.',
      'A child aged 0 to 4 months is next due at month 5.'
    ]);
  });

  it('has rules for every Bangladesh tile and none for the registrations', () => {
    const values = valuesOf(list());
    ['anc', 'pnc', 'child', 'pw-registration', 'pregnancy-outcome', 'family-planning'].forEach((key) => {
      expect(needsValues(textsOf(key))).toBe(true);
      expect(appRules(textsOf(key))).toBeUndefined();
      expect((appRules(textsOf(key), values) as string[]).join()).not.toMatch(/undefined|NaN|\{/);
    });
    ['ncd', 'eye-care', 'cataract', 'communicable'].forEach((key) => {
      expect(needsValues(textsOf(key))).toBe(false);
      expect((appRules(textsOf(key)) as string[]).length).toBeGreaterThan(0);
    });
    expect(appRules(textsOf('member-registration'), values)).toEqual([]);
  });

  it("works for another country's texts and rule names", () => {
    const values = valuesOf([{ workflow: 'maternal', rules: { revisitDays: 7 }, defaults: { revisitDays: 10 } }]);
    expect(appRules(['Hidden for {revisitDays} after a visit.', 'At most 1 a day.'], values)).toEqual([
      'Hidden for 7 days after a visit.',
      'At most 1 a day.'
    ]);
  });

  it('guesses no number when a value is unknown', () => {
    expect(appRules(textsOf('anc'), valuesOf([list()[0]]))).toBeUndefined(); // no lmpThresholdDays
    expect(valuesOf([])).toBeUndefined();
  });

  it('keeps the read-only inputs of each workflow in the workflow_catalog table', () => {
    const inputsOf = (key: string) => SEEDED_ROWS.find((row) => row.key === key)?.appInputs || [];
    expect(inputsOf('anc')).toEqual([
      'Days since last period',
      'Days since due date (EDD)',
      'Abortion recorded',
      'Done today; days since the last visit of this workflow; last visit high-risk'
    ]);
    expect(inputsOf('family-planning')).toContain('Marital status');
    expect(inputsOf('ncd')).toEqual(['Visits today; hours since the last visit']);
    expect(inputsOf('member-registration')).toEqual([]);
  });
});
