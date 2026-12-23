import { questionFacts } from '../questionFacts';

const layout = [
  { id: 'sec', viewType: 'CardView', title: 'Vitals' },
  {
    id: 'cough',
    family: 'sec',
    orderId: 1,
    viewType: 'SingleSelectionView',
    title: 'Cough',
    isMandatory: true,
    optionsList: [
      { id: 'yes', name: 'Yes' },
      { id: 'no', name: 'No' }
    ],
    condition: [{ eq: 'yes', targetId: 'days', visibility: 'visible' }]
  },
  {
    id: 'days',
    family: 'sec',
    orderId: 2,
    viewType: 'EditText',
    inputType: 2,
    title: 'Number of days',
    visibility: 'gone',
    minValue: 0,
    maxValue: 30.0,
    maxLength: 2.0,
    unitMeasurement: 'days',
    hint: 'Enter days',
    errorMessage: 'Days are required'
  }
];
const factsOf = (id: string) => Object.fromEntries(questionFacts(layout, id).map((f) => [f.label, f.values]));

describe('questionFacts (PRD V1 UC-04: every other field read-only)', () => {
  it('lists the options and what the answer controls', () => {
    expect(factsOf('cough')).toEqual({
      'Question ID': ['cough'],
      Section: ['Vitals'],
      Type: ['Radio input'],
      Mandatory: ['Yes'],
      Options: ['Yes', 'No'],
      'When it is shown': ['Always'],
      'Its answer controls': ['Number of days']
    });
  });

  it('lists the limits, texts and when it is shown', () => {
    expect(factsOf('days')).toEqual({
      'Question ID': ['days'],
      Section: ['Vitals'],
      Type: ['Integer'],
      Mandatory: ['No'],
      Unit: ['days'],
      'Allowed value': ['at least 0, at most 30'],
      Length: ['at most 2 characters'],
      Placeholder: ['Enter days'],
      'Error message': ['Days are required'],
      'When it is shown': ['Shown when Cough is Yes']
    });
  });

  it('is empty for a question that is not in the form', () => {
    expect(questionFacts(layout, 'x')).toEqual([]);
  });
});
