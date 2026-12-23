import { ICvdChart } from '../../../services/cvdChartAPI';
import { bandsOf, cellIndex, changesBetween, cloneChart, entryLabel, levelsOf, setCell, toScore } from '../chartRows';

const chart = (): ICvdChart => ({
  non_lab: [
    {
      age: '40-44',
      gender: 'Male',
      is_smoker: false,
      risk_factors: [
        { bmi: '<20', sbp: '<120', risk_level: 'Low risk', risk_score: '3' },
        { bmi: '20-24.99', sbp: '<120', risk_level: 'Low risk', risk_score: '4' },
        { bmi: '<20', sbp: '>=180', risk_level: 'High risk', risk_score: '24' },
        { bmi: '20-24.99', sbp: '>=180', risk_level: 'High risk', risk_score: '26' }
      ]
    }
  ]
});

describe('chartRows', () => {
  it('labels an entry and lists its bands in chart order', () => {
    const entry = chart().non_lab[0];
    expect(entryLabel(entry)).toBe('Male, 40-44, non-smoker');
    expect(entryLabel({ ...entry, is_smoker: true })).toBe('Male, 40-44, smoker');
    expect(bandsOf(entry, 'bmi')).toEqual(['<20', '20-24.99']);
    expect(bandsOf(entry, 'sbp')).toEqual(['<120', '>=180']);
    expect(cellIndex(entry, '20-24.99', '>=180')).toBe(3);
    expect(cellIndex(entry, '>=35', '>=180')).toBe(-1);
  });

  it('lists the levels the chart already uses', () => {
    expect(levelsOf(chart()).sort()).toEqual(['High risk', 'Low risk']);
  });

  it('reads a score: digits become a number, blank and other text are kept for the server to reject', () => {
    expect(toScore(' 12 ')).toBe(12);
    expect(toScore('')).toBe('');
    expect(toScore('1.5')).toBe('1.5');
    expect(toScore('-3')).toBe('-3');
  });

  it('changes one cell without touching the original or the other cells', () => {
    const original = chart();
    const edited = setCell(original, 'non_lab', 0, 2, 'risk_score', '30');
    expect(edited.non_lab[0].risk_factors[2].risk_score).toBe(30);
    expect(edited.non_lab[0].risk_factors[3].risk_score).toBe('26');
    expect(original.non_lab[0].risk_factors[2].risk_score).toBe('24');
    expect(setCell(original, 'non_lab', 0, 0, 'risk_level', 'High risk').non_lab[0].risk_factors[0].risk_level).toBe(
      'High risk'
    );
  });

  it('lists what differs between the original and the edit, and treats "24" and 24 as the same', () => {
    const original = chart();
    expect(changesBetween(original, cloneChart(original))).toEqual([]);
    let edited = setCell(original, 'non_lab', 0, 2, 'risk_score', '24');
    expect(changesBetween(original, edited)).toEqual([]);
    edited = setCell(edited, 'non_lab', 0, 2, 'risk_score', '30');
    edited = setCell(edited, 'non_lab', 0, 0, 'risk_level', 'High risk');
    const changes = changesBetween(original, edited);
    expect(changes).toHaveLength(2);
    expect(changes.map((c) => `${c.field}:${c.from}>${c.to}`).sort()).toEqual([
      'risk_level:Low risk>High risk',
      'risk_score:24>30'
    ]);
    expect(changes[0].label).toContain('Male, 40-44, non-smoker, BMI <20, SBP');
  });
});
