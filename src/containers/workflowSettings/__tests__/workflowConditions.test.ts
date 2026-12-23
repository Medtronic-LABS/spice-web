import { IClinicalWorkflow } from '../../../services/workflowSettingsAPI';
import { addRule, describeRule, editable, removeRule, setField, tileTitle, toAge, workflowNote, yearsMonths } from '../workflowConditions';

const wf = (id: number, active: boolean, appTypes: string[]): IClinicalWorkflow => ({
  id,
  name: `w${id}`,
  workflowName: `w${id}`,
  active,
  appTypes
});

describe('workflowConditions', () => {
  it('lists only active community workflows', () => {
    const list = [wf(1, true, ['COMMUNITY']), wf(2, false, ['COMMUNITY']), wf(3, true, ['NON_COMMUNITY'])];
    expect(editable(list).map((w) => w.id)).toEqual([1]);
  });

  it('reads ages: blank is no limit, digits are numbers, other text is kept for the server to reject', () => {
    expect(toAge('')).toBeNull();
    expect(toAge(' 12 ')).toBe(12);
    expect(toAge('1.5')).toBe('1.5');
    expect(toAge('-3')).toBe('-3');
  });

  it('edits one rule and keeps its other keys', () => {
    const rules = [{ moduleType: 'assessment', gender: 'male', category: 'ncd' }, { moduleType: 'medicalreview' }];
    const next = setField(rules, 0, 'gender', '');
    expect(next[0]).toEqual({ moduleType: 'assessment', gender: null, category: 'ncd' });
    expect(next[1]).toBe(rules[1]);
    expect(rules[0].gender).toBe('male');
  });

  it('shows months as years and months', () => {
    expect(yearsMonths(168)).toBe('14 y');
    expect(yearsMonths(25)).toBe('2 y 1 m');
    expect(yearsMonths(6)).toBe('6 m');
    expect(yearsMonths(0)).toBe('0 m');
    expect(yearsMonths(null)).toBe('');
    expect(yearsMonths('x')).toBe('');
  });

  it('adds and removes rules', () => {
    expect(addRule([])).toEqual([{ moduleType: 'assessment' }]);
    expect(removeRule([{ moduleType: 'a' }, { moduleType: 'b' }], 0)).toEqual([{ moduleType: 'b' }]);
  });

  it('describes a rule in words', () => {
    expect(describeRule({ gender: 'female', minAge: 168, maxAge: 661 })).toBe('Women and girls, 14 y to under 55 y 1 m');
    expect(describeRule({ gender: 'Other', minAge: 216, maxAge: null })).toBe('Other, 18 y and over');
    expect(describeRule({ gender: 'male', minAge: 0, maxAge: 25 })).toBe('Men and boys, under 2 y 1 m');
    expect(describeRule({ gender: 'both' })).toBe('Everyone, all ages');
    expect(describeRule({ moduleType: 'assessment' })).toBe('No gender set, so not shown to any member, all ages');
  });

  it('titles a section by the tile and notes only where the rules are not the whole story', () => {
    const w = (workflowName: string, name = 'x'): IClinicalWorkflow => ({ id: 1, name, workflowName, active: true });
    expect(tileTitle(w('pwProfile', 'PW Profile'))).toBe('Pregnant Women Registration');
    expect(tileTitle(w('other_services', 'Communicable Diseases'))).toBe('Communicable Diseases');
    expect(tileTitle(w('confirm_diagnosis', 'Confirm Diagnosis'))).toBe('Confirm Diagnosis');
    expect(workflowNote(w('rmnch'))).toContain('Child Health, ANC or PNC');
    expect(workflowNote(w('eye_care'))).toBeUndefined();
  });
});
