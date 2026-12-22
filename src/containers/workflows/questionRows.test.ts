import { buildSections, contextRuleSentence, typeOf } from './questionRows';

const layout = [
  { id: 'main', viewType: 'CardView', title: 'Main', familyOrder: 1 },
  {
    id: 'hasSymptoms',
    family: 'main',
    orderId: 1,
    viewType: 'SingleSelectionView',
    title: 'Symptoms?',
    isMandatory: true,
    optionsList: [{ id: 'Yes', name: 'Yes' }],
    condition: [
      { eq: 'Yes', targetId: 'symptoms', visibility: 'visible' },
      { eq: 'No', targetId: 'worse', visibility: 'gone' }
    ]
  },
  { id: 'symptoms', family: 'main', orderId: 2, viewType: 'Spinner', title: 'Which', visibility: 'gone' },
  {
    id: 'worse',
    family: 'main',
    orderId: 3,
    viewType: 'EditText',
    inputType: 8192,
    unitMeasurement: 'kg',
    title: 'Weight',
    hint: 'h'
  },
  {
    id: 'edema',
    family: 'loose',
    orderId: 1,
    viewType: 'EditText',
    inputType: 2,
    title: '',
    contextRule: { context: 'gestationalWeeks', greaterThan: 12, whenUnknown: 'show' }
  }
];

describe('buildSections', () => {
  const sections = buildSections(layout);
  it('groups by card then loose family and numbers across the form', () => {
    expect(sections.map((s) => [s.title, s.rows.map((r) => r.number)])).toEqual([
      ['Main', [1, 2, 3]],
      ['loose', [4]]
    ]);
  });
  it('builds tags and types', () => {
    const [a, , w] = sections[0].rows;
    expect(a).toMatchObject({ required: true, controls: 2, type: 'Radio input' });
    expect(w).toMatchObject({ type: 'Decimal', unit: 'kg', hasHint: true });
  });
  it('builds shown-when sentences from other fields and context rules', () => {
    expect(sections[0].rows[1].shownWhen).toBe('Shown when Symptoms? is Yes');
    expect(sections[0].rows[1].hiddenByDefault).toBe(true);
    expect(sections[0].rows[1].shownByApp).toBe(false);
    expect(sections[0].rows[2].shownWhen).toBe('Hidden when Symptoms? is No');
    expect(sections[1].rows[0].label).toBe('edema');
    expect(sections[1].rows[0].shownWhen).toBe(
      'Shown when gestational age (weeks) is above 12 (shown when it is not known)'
    );
  });
});

it('marks a hidden field nothing shows as shown by the app', () => {
  const rows = buildSections([
    { id: 'camp', family: 'x', viewType: 'DatePicker', title: 'Camp', visibility: 'gone' }
  ])[0].rows;
  expect(rows[0]).toMatchObject({ hiddenByDefault: true, shownByApp: true });
});

describe('helpers', () => {
  it('names types', () => expect(typeOf({ viewType: 'EditText', inputType: 1 })).toBe('Text'));
  it('ignores unknown contexts', () => expect(contextRuleSentence({ context: 'x' })).toBeUndefined());
});
