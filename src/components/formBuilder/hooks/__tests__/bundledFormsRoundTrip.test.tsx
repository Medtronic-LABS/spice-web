import fs from 'fs';
import path from 'path';
import { act, renderHook } from '@testing-library/react';
import { useParams } from 'react-router-dom';
import useFormCustomization from '../useFormCustomization';

jest.mock('react-router-dom', () => ({
  useParams: jest.fn()
}));

// UHIS-3394 (P3-2): every bundled mobile form must survive the region builder's load and save path
// untouched when the admin changes nothing. KNOWN_DIFFS lists what the builder changes today; each
// fix (UHIS-3398 save fidelity, UHIS-3400 unsupported view types, UHIS-3401 conditions) removes entries.
const FIXTURES = path.join(__dirname, '../../__fixtures__/bundledForms');

const KNOWN_DIFFS: Record<string, string[]> = {};

const loadLayout = (file: string): any[] => JSON.parse(fs.readFileSync(path.join(FIXTURES, file), 'utf8')).formLayout;

const roundTrip = (layout: any[]) => {
  const { result } = renderHook(() => useFormCustomization(true));
  let grouped: any;
  act(() => {
    // deep copy: the builder mutates what it is given
    grouped = result.current.groupViewsByFamily(JSON.parse(JSON.stringify(layout)));
  });
  return result.current.presentableJson(grouped);
};

// The builder turns "60" into 60 for min/max; the app reads them as Double (FormLayout.kt), so both are the same.
const NUMERIC_KEYS = ['minValue', 'maxValue', 'minLength', 'maxLength'];
const sameValue = (key: string, before: any, after: any) =>
  JSON.stringify(before) === JSON.stringify(after) ||
  (NUMERIC_KEYS.includes(key) && before !== '' && Number(before) === Number(after));

const diffsFor = (before: any[], after: any[]): string[] => {
  const out: string[] = [];
  const afterById = new Map(after.map((x) => [x.id, JSON.parse(JSON.stringify(x))]));
  before.forEach((b) => {
    const a = afterById.get(b.id);
    if (!a) {
      out.push(`${b.id}: field missing after save`);
      return;
    }
    Object.keys({ ...b, ...a }).forEach((k) => {
      if (!sameValue(k, b[k], a[k])) {
        out.push(`${b.id}.${k}: ${JSON.stringify(b[k])} -> ${JSON.stringify(a[k])}`);
      }
    });
  });
  if (after.length !== before.length) {
    out.push(`field count ${before.length} -> ${after.length}`);
  }
  return out.sort();
};

describe('bundled forms round trip through the region form builder', () => {
  beforeEach(() => {
    (useParams as any).mockReturnValue({ form: 'assessment' });
  });

  const files = fs.readdirSync(FIXTURES).filter((f) => f.endsWith('.json'));

  it('has all 17 bundled forms as fixtures', () => {
    expect(files).toHaveLength(17);
  });

  // UHIS-3411: a field's gestational-age rule must come back from the builder exactly as it went in.
  it('keeps a contextRule on a field through load and save', () => {
    const layout = loadLayout('rmnch_anc_visit.json');
    const rule = { context: 'gestationalWeeks', greaterThan: 12, lessThanOrEqual: 40, whenUnknown: 'show' };
    layout.find((x) => x.id === 'edema').contextRule = rule;
    layout.find((x) => x.id === 'folicAcidTablets').contextRule = {
      context: 'gestationalWeeks',
      lessThanOrEqual: 12,
      whenUnknown: 'hide'
    };

    const after = roundTrip(layout);

    expect(after.find((x: any) => x.id === 'edema').contextRule).toEqual(rule);
    expect(diffsFor(layout, after)).toEqual([]);
  });

  test.each(files)('%s is saved unchanged', (file) => {
    const layout = loadLayout(file);
    const diffs = diffsFor(layout, roundTrip(layout));
    expect(diffs).toEqual(KNOWN_DIFFS[file] || []);
  });
});
