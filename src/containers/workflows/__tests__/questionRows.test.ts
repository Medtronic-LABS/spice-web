import { typeOf } from '../questionRows';

describe('typeOf', () => {
  it.each([
    ['phone_number', 3, 'Phone number'],
    ['phoneNumber', 3, 'Phone number'],
    ['systolic', 3, 'Integer'],
    ['numberOfLivingChildren', 3, 'Integer'],
    ['pulse', 2, 'Integer'],
    ['weight', 8192, 'Decimal'],
    ['fullName', undefined, 'Text']
  ])('%s with keypad %s is %s', (id, inputType, type) => {
    expect(typeOf({ id, viewType: 'EditText', inputType })).toBe(type);
  });
});
