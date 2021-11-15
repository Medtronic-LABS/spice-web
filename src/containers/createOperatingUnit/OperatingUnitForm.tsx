import React from 'react';
import { Field } from 'react-final-form';
import SelectInput from '../../components/formFields/SelectInput';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, required, validateEmail } from '../../utils/validation';

/**
 * Renders the fields for operatingUnit form
 * @returns {React.ReactElement}
 */
const OperatingUnitForm = (): React.ReactElement => {
  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='operatingUnit.name'
          type='text'
          validate={composeValidators(required)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Name'
              placeholder='Enter Name'
              errorLabel='name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='operatingUnit.county'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='County'
              placeholder='Enter County'
              errorLabel='county'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='operatingUnit.email'
          type='text'
          validate={composeValidators(required, validateEmail)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Email ID'
              placeholder='Enter Email ID'
              errorLabel='email ID'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='operatingUnit.address'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Address'
              placeholder='Enter Address'
              errorLabel='address'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='operatingUnit.account'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              options={[]}
              placeholder='Select Account'
              label='Account'
              errorLabel='account'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default OperatingUnitForm;
