import { isNonLatin, move, titleCase, toItems, toRows } from '../menuEdit';

const menu = {
  items: [
    { name: 'DASHBOARD', displayValue: 'Dashboard' },
    { name: 'HOUSEHOLDS', displayValue: 'Households' }
  ],
  labelsByCulture: { bn: [{ name: 'DASHBOARD', displayValue: 'ড্যাশবোর্ড' }] },
  allowedItems: ['HOUSEHOLDS', 'DASHBOARD', 'DISPENSE']
};

describe('menuEdit', () => {
  it('lists enabled items in stored order, then the rest off', () => {
    const rows = toRows(menu, 'bn');
    expect(rows.map((r) => [r.name, r.on])).toEqual([
      ['DASHBOARD', true],
      ['HOUSEHOLDS', true],
      ['DISPENSE', false]
    ]);
    expect(rows[0].labels).toEqual({ bn: 'ড্যাশবোর্ড' });
    expect(rows[1].labels).toEqual({});
  });

  it('gives a tab that is off a readable default label', () => {
    expect(toRows(menu, 'bn')[2].displayValue).toBe('Dispense');
    expect(titleCase('MY PATIENTS')).toBe('My Patients');
  });

  it('sends only enabled rows in order and drops blank labels', () => {
    const rows = toRows(menu, 'bn');
    rows[0].labels.bn = '  ';
    rows[2].on = true;
    expect(toItems(rows).map((i) => i.name)).toEqual(['DASHBOARD', 'HOUSEHOLDS', 'DISPENSE']);
    expect(toItems(rows)[0].labels).toEqual({});
  });

  it('moves a row and ignores out of range moves', () => {
    const rows = toRows(menu, 'bn');
    expect(move(rows, 0, 1).map((r) => r.name)).toEqual(['HOUSEHOLDS', 'DASHBOARD', 'DISPENSE']);
    expect(move(rows, 0, -1)).toBe(rows);
    expect(move(rows, 2, 3)).toBe(rows);
  });

  it('shows a stored default label in the second language when that language has no label of its own', () => {
    const rows = toRows(
      {
        items: [
          { name: 'HOUSEHOLDS', displayValue: 'খানার তালিকা' },
          { name: 'DASHBOARD', displayValue: 'Dashboard' },
          { name: 'DISPENSE', displayValue: 'বিতরণ' }
        ],
        labelsByCulture: { bn: [{ name: 'DISPENSE', displayValue: 'ওষুধ বিতরণ' }] },
        allowedItems: ['HOUSEHOLDS', 'DASHBOARD', 'DISPENSE', 'MY PATIENTS']
      },
      'bn'
    );
    expect(rows[0].labels).toEqual({ bn: 'খানার তালিকা' });
    expect(rows[1].labels).toEqual({});
    expect(rows[2].labels).toEqual({ bn: 'ওষুধ বিতরণ' }); // a label of its own wins over the default
    expect(rows[3].labels).toEqual({}); // a tab that is off has a plain-English default
    expect(isNonLatin('Households')).toBe(false);
    expect(isNonLatin('Kaya')).toBe(false);
    expect(isNonLatin('খানার')).toBe(true);
    expect(isNonLatin('घर')).toBe(true);
  });

  it('uses whatever second language the server has, and none when it has only English', () => {
    const sw = { ...menu, labelsByCulture: { sw: [{ name: 'DASHBOARD', displayValue: 'Dashibodi' }] } };
    expect(toRows(sw, 'sw')[0].labels).toEqual({ sw: 'Dashibodi' });
    const bnDefault = { ...menu, items: [{ name: 'HOUSEHOLDS', displayValue: 'খানার তালিকা' }] };
    expect(toRows(bnDefault, undefined)[0].labels).toEqual({}); // no second language: nothing is filled in
  });
});
