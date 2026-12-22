import {
  isConditionValuePresent,
  isValidThreshold,
  normalizeConditions,
  rememberOriginalConditions
} from '../ConditionUtils';

describe('ConditionUtils', () => {
  it('accepts 0, decimals and numeric text as thresholds, nothing else', () => {
    [0, 3.9, '0', '3.9', ' 12 '].forEach((value) => expect(isValidThreshold(value)).toBe(true));
    ['', '  ', 'abc', undefined, null, NaN].forEach((value) => expect(isValidThreshold(value)).toBe(false));
  });

  it('counts 0 and false as values, and empty things as missing', () => {
    [0, false, true, 'a', ['a']].forEach((value) => expect(isConditionValuePresent(value)).toBe(true));
    ['', '  ', [], undefined, null].forEach((value) => expect(isConditionValuePresent(value)).toBe(false));
  });

  describe('normalizeConditions', () => {
    beforeEach(() =>
      rememberOriginalConditions([
        { id: 'a', condition: [{ greaterThanOrEqual: '2', targetId: 't', visibility: 'visible' }] }
      ])
    );

    it('leaves a threshold the admin did not touch exactly as loaded, even as text', () => {
      const json = normalizeConditions({
        id: 'a',
        condition: [{ greaterThanOrEqual: '2', targetId: 't', visibility: 'visible' }]
      });
      expect(json.condition[0].greaterThanOrEqual).toBe('2');
    });

    it('turns a typed threshold into a number', () => {
      const json = normalizeConditions({ id: 'a', condition: [{ greaterThanOrEqual: '3.9', targetId: 't' }] });
      expect(json.condition[0].greaterThanOrEqual).toBe(3.9);
    });

    it('turns a typed threshold on a new condition into a number and keeps other keys', () => {
      const json = normalizeConditions({
        id: 'new',
        condition: [{ lessThanOrEqual: '0', targetId: 't', visibility: 'gone' }]
      });
      expect(json.condition[0]).toEqual({ lessThanOrEqual: 0, targetId: 't', visibility: 'gone' });
    });

    it('does not touch eq, eqList or fields without conditions', () => {
      const withEq = { id: 'a', condition: [{ eq: '1', eqList: ['x'], targetId: 't' }] };
      expect(normalizeConditions(withEq).condition[0]).toEqual({ eq: '1', eqList: ['x'], targetId: 't' });
      expect(normalizeConditions({ id: 'b' })).toEqual({ id: 'b' });
      expect(normalizeConditions(undefined)).toBeUndefined();
    });
  });
});
