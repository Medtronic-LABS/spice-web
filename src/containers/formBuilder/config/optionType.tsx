import { useState } from 'react';
import { Field, Form } from 'react-final-form';
import Radio from '../../../components/formFields/Radio';
import { CustomizableFieldsKey } from '../views/view';

const optionTypes = [
  { label: 'Binary', value: 'boolean' },
  { label: 'String', value: 'string' }
];

const OptionTypes = ({
  field,
  obj,
  onChange,
  setErrorCollector
}: {
  field: CustomizableFieldsKey;
  obj: any;
  onChange: (key?: string, val?: any) => void;
  setErrorCollector: React.Dispatch<React.SetStateAction<{}>>;
}) => {
  const [stringOptions, setStringOptions] = useState([]);
  const [booleanOptions, setBooleanOptions] = useState([]);
  return (
    <Form
      onSubmit={() => {
        return;
      }}
      render={() => (
        <Field
          name={`radio${obj.id}`}
          type='radio'
          render={(props) => {
            return (
              <Radio
                key={obj.id}
                {...props}
                fieldLabel='Option Types'
                errorLabel='option types'
                options={optionTypes}
                value={obj[field] || ''}
                onChange={(value) => {
                  obj[field] = value;
                  const positiveOption = obj.optionsList.find(
                    (option: any) => typeof option?.id === 'boolean' && !!option?.id
                  );
                  const negativeOption = obj.optionsList.find(
                    (option: any) => typeof option?.id === 'boolean' && !option?.id
                  );
                  const isStringOptions = obj.optionsList.every(
                    (option: any) => !!option?.id && typeof option.id === 'string'
                  );
                  if (value === 'boolean') {
                    if (isStringOptions) {
                      setStringOptions(obj.optionsList);
                    }
                    obj.optionsList = booleanOptions;
                  } else {
                    if (positiveOption && negativeOption) {
                      setBooleanOptions(obj.optionsList);
                    }
                    obj.optionsList = stringOptions;
                  }
                  obj.condition.forEach((_: any, index: number) => {
                    if (obj.condition[index]) {
                      obj.condition[index].eq = '';
                    }
                    setErrorCollector((prev) => ({
                      ...prev,
                      [`${obj.family}.${obj.id}.condition[${index}]`]: {
                        isValid: false,
                        family: obj.family,
                        id: obj.id,
                        field: 'condition',
                        subField: `condition[${index}]`
                      }
                    }));
                  });
                  onChange?.();
                  setErrorCollector((prev) => ({
                    ...prev,
                    [`${obj.family}.${obj.id}.optionsList`]: {
                      isValid:
                        obj.optionsList.length &&
                        (value === 'boolean'
                          ? obj.optionsList.length === 2 && !!obj.optionsList.every((option: any) => !!option?.name)
                          : true),
                      family: obj.family,
                      id: obj.id,
                      field
                    }
                  }));
                }}
              />
            );
          }}
        />
      )}
    />
  );
};

export default OptionTypes;
