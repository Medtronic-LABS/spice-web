import { ICondition } from '../../../services/workflowSettingsAPI';
import {
  BUILT_IN_RULES,
  eligibilitySentence,
  FOLLOW_UP,
  newRuleFor,
  ruleAppliesToRow,
  rowRules
} from '../detailsRules';

// the RMNCH rules as stored today
const rmnch: ICondition[] = [
  { gender: 'male', maxAge: 25, minAge: 0, subModule: 'childhoodVisit', moduleType: 'assessment' },
  { gender: 'female', maxAge: 25, minAge: 0, subModule: 'childhoodVisit', moduleType: 'assessment' },
  { gender: 'female', maxAge: 661, minAge: 168, moduleType: 'assessment' }
];

describe('detailsRules', () => {
  it('shows ANC and PNC the rule without a sub-module and the child row the two child rules', () => {
    expect(rowRules(rmnch, 'anc').map((r) => r.index)).toEqual([2]);
    expect(rowRules(rmnch, 'pnc').map((r) => r.index)).toEqual([2]);
    expect(rowRules(rmnch, 'child').map((r) => r.index)).toEqual([0, 1]);
  });

  it('gives every rule to a row of a workflow that has only one', () => {
    expect(rowRules(rmnch, 'ncd')).toHaveLength(3);
    expect(ruleAppliesToRow({ subModule: 'anything' }, 'cataract')).toBe(true);
  });

  it('matches a rule with its own sub-module to the right row', () => {
    expect(ruleAppliesToRow({ subModule: 'anc' }, 'anc')).toBe(true);
    expect(ruleAppliesToRow({ subModule: 'anc' }, 'pnc')).toBe(false);
    expect(ruleAppliesToRow({ subModule: 'pncMother' }, 'pnc')).toBe(true);
    expect(ruleAppliesToRow({ subModule: 'pncChild' }, 'child')).toBe(true);
  });

  it('gives a new child rule its sub-module and any other row a plain rule', () => {
    expect(newRuleFor('child')).toEqual({ moduleType: 'assessment', subModule: 'childhoodVisit' });
    expect(newRuleFor('anc')).toEqual({ moduleType: 'assessment' });
  });

  it('writes the prototype sentence, or says every patient when there is no rule', () => {
    expect(eligibilitySentence([])).toBe('Health workers see this workflow for every patient.');
    expect(eligibilitySentence([rmnch[2]])).toContain(
      'Health workers see this workflow for patients where: Women and girls'
    );
    expect(eligibilitySentence([rmnch[0], rmnch[1]])).toContain('; or ');
  });

  it('says which visit rules a row shows and has built-in rules for the workflows that have them', () => {
    expect(FOLLOW_UP.anc.keys).toEqual(['ancRevisitDays', 'postnatalWindowDays', 'overdueGraceDays']);
    expect(FOLLOW_UP.child).toEqual({ workflow: 'rmnch', keys: ['childVisitSchedule'] });
    expect(FOLLOW_UP['pw-registration']).toEqual({ workflow: 'pwProfile', keys: ['lmpThresholdDays'] });
    [
      'anc',
      'pnc',
      'child',
      'pw-registration',
      'pregnancy-outcome',
      'family-planning',
      'ncd',
      'eye-care',
      'cataract'
    ].forEach((key) => expect(BUILT_IN_RULES[key].length).toBeGreaterThan(0));
  });
});
