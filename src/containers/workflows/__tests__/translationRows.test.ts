import { buildTranslationRows, coverage, withTranslation } from '../translationRows';

const layout = [
  { id: 'main', viewType: 'CardView', title: 'Main', titleCulture: 'প্রধান', familyOrder: 1 },
  {
    id: 'q1',
    family: 'main',
    orderId: 1,
    viewType: 'SingleSelectionView',
    title: 'Symptoms?',
    titleCulture: 'লক্ষণ?',
    hint: 'Pick one',
    optionsList: [
      { id: 'Yes', name: 'Yes', cultureValue: 'হ্যাঁ' },
      { id: 'No', name: 'No' }
    ]
  },
  {
    id: 'q2',
    family: 'main',
    orderId: 2,
    viewType: 'EditText',
    title: 'Weight',
    errorMessage: 'Too high',
    cultureErrorMessage: '  '
  },
  { id: 'helper', family: 'main', orderId: 3, viewType: 'TextLabel', title: '' }
];

describe('buildTranslationRows', () => {
  const rows = buildTranslationRows('anc', layout);
  it('has a row per English text that has a Bangla field, in form order', () => {
    expect(rows.map((r) => [r.type, r.en, r.done])).toEqual([
      ['Section', 'Main', true],
      ['Question', 'Symptoms?', true],
      ['Help text', 'Pick one', false],
      ['Option', 'Yes', true],
      ['Option', 'No', false],
      ['Question', 'Weight', false],
      ['Error message', 'Too high', false]
    ]);
  });
  it('names where each text is', () => {
    expect(rows[0].where).toBe('Main');
    expect(rows[3].where).toBe('Main › Symptoms? › Yes');
  });
  it('counts coverage', () => expect(coverage(rows)).toEqual({ total: 7, done: 3, missing: 4, percent: 43 }));
});

describe('withTranslation', () => {
  it('sets a text, an option text, and removes the key when empty', () => {
    const hint = withTranslation(layout, { fieldId: 'q1', kind: 'hint' }, 'একটি');
    expect(hint[1].hintCulture).toBe('একটি');
    const opt = withTranslation(layout, { fieldId: 'q1', kind: 'option', optionId: 'No' }, 'না');
    expect(opt[1].optionsList[1].cultureValue).toBe('না');
    const cleared = withTranslation(layout, { fieldId: 'q1', kind: 'title' }, '  ');
    expect('titleCulture' in cleared[1]).toBe(false);
    expect(layout[1].titleCulture).toBe('লক্ষণ?');
  });
});
