import React from 'react';
import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToCaptilize, required, validateEntityName } from '../../utils/validation';

import Checkbox from '../../components/formFields/Checkbox';

/**
 * Renders the field for Lab test detail
 * @returns {React.ReactElement}
 */
function LabTestForm({
  name,
  isEdit = false,
  children,
  isFirstChild,
  detectFieldChange,
  index
}: {
  name: string;
  isEdit?: boolean;
  children?: React.ReactElement;
  isFirstChild?: boolean;
  detectFieldChange?: any;
  index?: number;
}): React.ReactElement {
  return (
    <section className='position-relative'>
      <div
        className={`row gx-1dot25 ${isEdit ? 'pe-0 pb-0' : 'pe-lg-3 pb-3 pb-lg-0'} ${
          isFirstChild || isEdit ? '' : 'mt-1dot5'
        }`}
      >
        <div className={`col-md-6 col-12 ${isEdit ? '' : 'col-lg-6'}`}>
          <Field
            name={`${name}.name`}
            type='text'
            validate={composeValidators(required, validateEntityName)}
            format={convertToCaptilize}
            parse={convertToCaptilize}
            render={({ input, meta }) => (
              <TextInput
                {...input}
                label='Name'
                errorLabel='name'
                disabled={isEdit}
                error={(meta.touched && meta.error) || undefined}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  input.onChange(event);
                  detectFieldChange?.(event.target.value, index);
                }}
              />
            )}
          />
        </div>
        <div className={`col-md-6 col-12 ${isEdit ? '' : 'col-lg-3'}`}>
          <Field
            name={`${name}.is_active`}
            type='checkbox'
            render={({ input }) => <Checkbox switchCheckbox={true} label='Status' disabled={!isEdit} {...input} />}
          />
        </div>
      </div>
      {!isEdit && <div>{children}</div>}
    </section>
  );
}

export default LabTestForm;
