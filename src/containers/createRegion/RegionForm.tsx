import React from 'react';
import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  convertToCaptilize,
  convertToNumber,
  required,
  validateEmail,
  validateText,
  minLength,
  validateCountryCode,
  normalizePhone
} from '../../utils/validation';

/**
 * Renders the fields for region form
 * @returns {React.ReactElement}
 */
const RegionForm = (): React.ReactElement => {
  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='region.name'
          type='text'
          validate={composeValidators(required, validateText, minLength(2))}
          format={convertToCaptilize}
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
          name='region.country_code'
          type='text'
          validate={composeValidators(required, validateCountryCode)}
          parse={convertToNumber}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              placeholder='Enter Country code'
              label='Country code'
              errorLabel='country code'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='region.email'
          type='text'
          validate={validateEmail}
          parse={(value: string) => value}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Email ID'
              placeholder='Enter Email ID'
              errorLabel='email ID'
              required={false}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='region.phone_number'
          type='text'
          parse={normalizePhone}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Phone Number'
              placeholder='Enter Phone Number'
              errorLabel='phone number'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default RegionForm;
