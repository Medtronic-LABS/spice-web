import { IMetaValue } from '../../../services/metaValuesAPI';
import { isChanged, labelOf, toEdit, toNew, toOrder, withLabel } from '../metaValues';

const v: IMetaValue = {
  id: 1,
  category: 'population_type',
  name: 'General population',
  value: 'generalPopulation',
  displayOrder: 1,
  active: true,
  displayValues: { bn: 'সাধারণ', en: 'General' }
};

describe('metaValues', () => {
  it("reads and writes the second language's label and keeps other languages", () => {
    expect(labelOf(v, 'bn')).toBe('সাধারণ');
    expect(withLabel(v, 'bn', 'নতুন').displayValues).toEqual({ bn: 'নতুন', en: 'General' });
    expect(withLabel(v, 'bn', '  ').displayValues).toEqual({ en: 'General' });
    expect(labelOf({ ...v, displayValues: null }, 'bn')).toBe('');
  });

  it('works for any second language, and changes nothing when the server has none', () => {
    expect(labelOf(v, 'sw')).toBe('');
    expect(withLabel(v, 'sw', 'Kawaida').displayValues).toEqual({ bn: 'সাধারণ', en: 'General', sw: 'Kawaida' });
    expect(labelOf(v, undefined)).toBe('');
    expect(withLabel(v, undefined, 'x')).toBe(v);
    expect(toNew('c', 'k', 'N', 'Kawaida', 'sw').displayValues).toEqual({ sw: 'Kawaida' });
    expect(toNew('c', 'k', 'N', 'x', undefined)).toEqual({ category: 'c', value: 'k', name: 'N' });
  });

  it('detects a change in name, order, active or the translated label only', () => {
    expect(isChanged(v, { ...v })).toBe(false);
    expect(isChanged(v, { ...v, name: 'General population ' })).toBe(false);
    expect(isChanged(v, { ...v, name: 'General' })).toBe(true);
    expect(isChanged(v, { ...v, displayOrder: 2 })).toBe(true);
    expect(isChanged(v, { ...v, active: false })).toBe(true);
    expect(isChanged(v, withLabel(v, 'bn', 'অন্য'), 'bn')).toBe(true);
    expect(isChanged(v, withLabel(v, 'bn', 'অন্য'))).toBe(false); // no language: labels are not compared
  });

  it('builds an edit without the value key and a new value with it', () => {
    expect(toEdit({ ...v, name: ' X ' })).toEqual({
      name: 'X',
      displayOrder: 1,
      active: true,
      displayValues: { bn: 'সাধারণ', en: 'General' }
    });
    expect(toNew('c', ' k ', ' N ', ' ', 'bn')).toEqual({ category: 'c', value: 'k', name: 'N' });
    expect(toNew('c', 'k', 'N', 'বাং', 'bn').displayValues).toEqual({ bn: 'বাং' });
  });

  it('reads the order box', () => {
    expect(toOrder('12')).toBe(12);
    expect(toOrder('')).toBeNull();
    expect(toOrder('x')).toBeNull();
  });
});
