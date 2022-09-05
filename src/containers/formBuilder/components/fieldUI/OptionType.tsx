import { useRef } from 'react';
import { Field } from 'react-final-form';
import Radio from '../../../../components/formFields/Radio';

const booleanDefaultValue = [
  { id: true, name: '' },
  { id: false, name: '' }
];

const optionTypes = [
  { label: 'Binary', value: 'boolean' },
  { label: 'String', value: 'string' }
];

const OptionType = ({ name, obj, field, form }: any) => {
  const stringOptionsRef = useRef<any>();
  const booleanOptionsRef = useRef<any>();

  return (
    <Field
      name={`${name}.${field}`}
      type='radio'
      parse={(value) => {
        // check prev value and store to local state
        if (obj[field] === 'boolean') {
          booleanOptionsRef.current = obj?.optionsList;
        } else {
          stringOptionsRef.current = obj?.optionsList;
        }
        // check new value and store to form state
        if (value === 'boolean') {
          obj.optionsList = booleanOptionsRef.current || booleanDefaultValue;
        } else {
          obj.optionsList = stringOptionsRef.current || [];
        }
        // reset eq condition field on toggle
        if ('condition' in obj) {
          obj.condition.forEach((item: any, index: number) => {
            if ('eq' in item) {
              obj.condition[index].eq = '';
            }
          });
        }
        return value;
      }}
      value={obj[field] || ''}
      render={({ input }) => {
        return (
          <Radio key={obj.id} input={input} fieldLabel='Option Types' errorLabel='option types' options={optionTypes} />
        );
      }}
    />
  );
};

export default OptionType;
