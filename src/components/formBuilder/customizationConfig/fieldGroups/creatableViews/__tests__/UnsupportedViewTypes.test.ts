import { getConfigByViewType } from '../../../../utils/CustomizationFieldUtils';
import EDIT_TEXT_CONFIG from '../EditText';

// UHIS-3400 (P3-8): the four bundled view types the builder had no editor for now have their own config,
// listing only what an admin should change.
describe.each([
  ['ExpandableInstruction', ['title', 'fieldName', 'instructions', 'visibility', 'condition']],
  ['AgeOrDob', ['title', 'fieldName', 'hint', 'visibility', 'isEnabled', 'isMandatory', 'disableFutureDate', 'maxAge']],
  [
    'MultiSelectSpinner',
    ['title', 'fieldName', 'visibility', 'isEnabled', 'isMandatory', 'optionsList', 'condition', 'errorMessage']
  ],
  ['QRView', ['title', 'fieldName', 'isMandatory']]
])('%s', (viewType, editable) => {
  const config = getConfigByViewType(viewType);

  it('has its own config, not the text-field fallback', () => {
    expect(config).not.toBe(EDIT_TEXT_CONFIG);
  });

  it('lists exactly the properties an admin may change', () => {
    expect(Object.keys(config.customizableFieldMeta).sort()).toEqual([...editable].sort());
  });

  it('keeps every other key of a field, including Bangla text and unknown keys', () => {
    const field: any = {
      id: 'x',
      viewType,
      family: 'f',
      title: 'T',
      titleCulture: 'ক',
      fieldName: 'x',
      someFutureKey: { a: 1 },
      orderId: 3
    };
    expect(config.getJSON?.({ ...field })).toEqual(field);
  });

  it('is not offered for new fields but can still create empty data', () => {
    expect(config.getEmptyData().viewType).toBe(viewType);
  });
});

describe('AgeOrDob maxAge', () => {
  const config = getConfigByViewType('AgeOrDob');

  it('turns typed text into a number and leaves a stored number alone', () => {
    expect((config.getJSON?.({ id: 'a', maxAge: '120' }) as any).maxAge).toBe(120);
    expect((config.getJSON?.({ id: 'a', maxAge: 130 }) as any).maxAge).toBe(130);
  });

  it('does not turn empty or non-numeric text into a number', () => {
    expect((config.getJSON?.({ id: 'a', maxAge: '' }) as any).maxAge).toBe('');
    expect((config.getJSON?.({ id: 'a', maxAge: 'abc' }) as any).maxAge).toBe('abc');
  });
});

describe('MultiSelectSpinner', () => {
  it('drops empty condition rows like the other select types', () => {
    const json: any = getConfigByViewType('MultiSelectSpinner').getJSON?.({
      id: 'a',
      condition: [null, { eqList: ['x'], targetId: 't' }]
    });
    expect(json.condition).toEqual([{ eqList: ['x'], targetId: 't' }]);
  });
});
