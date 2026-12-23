import {
  addBand,
  describeBand,
  effectiveRules,
  removeBand,
  setAncWait,
  setBand,
  setRule,
  toWhole
} from '../visitRules';

const defaults = {
  ancRevisitDays: { normal: 15, highRisk: 1 },
  childVisitSchedule: [
    { fromMonth: 0, toMonth: 4, nextAtMonth: 5 },
    { fromMonth: 5, toMonth: 5, nextAtMonth: 9 }
  ],
  postnatalWindowDays: 42
};

describe('visitRules', () => {
  it('reads whole numbers and keeps other text for the server to reject', () => {
    expect(toWhole(' 30 ')).toBe(30);
    expect(toWhole('')).toBe('');
    expect(toWhole('3.5')).toBe('3.5');
    expect(toWhole('-2')).toBe('-2');
  });

  it('shows the default for every rule that is not stored, and the stored value for the rest', () => {
    const rules = effectiveRules({ postnatalWindowDays: 30 }, defaults);
    expect(rules.postnatalWindowDays).toBe(30);
    expect(rules.ancRevisitDays).toEqual({ normal: 15, highRisk: 1 });
    rules.ancRevisitDays.normal = 99;
    expect(defaults.ancRevisitDays.normal).toBe(15);
  });

  it('edits one value without touching the others or the original', () => {
    const rules = effectiveRules({}, defaults);
    expect(setRule(rules, 'postnatalWindowDays', '28').postnatalWindowDays).toBe(28);
    expect(setAncWait(rules, 'highRisk', '2').ancRevisitDays).toEqual({ normal: 15, highRisk: 2 });
    const banded = setBand(rules, 1, 'nextAtMonth', '10');
    expect(banded.childVisitSchedule[1]).toEqual({ fromMonth: 5, toMonth: 5, nextAtMonth: 10 });
    expect(banded.childVisitSchedule[0]).toBe(rules.childVisitSchedule[0]);
    expect(rules.childVisitSchedule[1].nextAtMonth).toBe(9);
  });

  it('adds a band after the last one and removes a band by position', () => {
    const rules = effectiveRules({}, defaults);
    expect(addBand(rules).childVisitSchedule[2]).toEqual({ fromMonth: 6, toMonth: 6, nextAtMonth: 7 });
    expect(addBand({ childVisitSchedule: [] }).childVisitSchedule[0]).toEqual({
      fromMonth: 0,
      toMonth: 0,
      nextAtMonth: 1
    });
    expect(removeBand(rules, 0).childVisitSchedule).toEqual([{ fromMonth: 5, toMonth: 5, nextAtMonth: 9 }]);
  });

  it('describes a band only when all three values are numbers', () => {
    expect(describeBand({ fromMonth: 0, toMonth: 4, nextAtMonth: 5 })).toBe(
      'A child aged 0 to 4 months is next due at month 5.'
    );
    expect(describeBand({ fromMonth: 5, toMonth: 5, nextAtMonth: 9 })).toBe(
      'A child aged 5 months is next due at month 9.'
    );
    expect(describeBand({ fromMonth: '', toMonth: 5, nextAtMonth: 9 })).toBe('');
  });
});
