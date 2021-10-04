import React from 'react';
import { Field } from 'react-final-form';

import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  convertToNumber,
  maxLength,
  required,
  validateEmail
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
          validate={composeValidators(required)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Name'
              errorLabel='name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='region.countryCode'
          type='text'
          validate={composeValidators(required, maxLength(4))}
          parse={convertToNumber}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Country code'
              errorLabel='country code'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='region.email'
          type='text'
          validate={composeValidators(required, validateEmail)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Email ID'
              errorLabel='email ID'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='region.geographicFields'
          validate={required}
          render={({ meta, input }) => {
            return (
              <SelectInput
                {...(input as any)}
                label='Geographic Fields'
                options={[
                  { value: '1', label: 'State & District' },
                  { value: '2', label: 'County & Subcounty' }
                ]}
                error={(meta.touched && meta.error) || undefined}
                errorLabel='geographic fields'
              />
            );
          }}
        />
      </div>
      <div className='col-sm-6 col-12 mt-0'>
        <Field
          name='region.unitMeasurements'
          validate={required}
          render={({ meta, input }) => {
            return (
              <SelectInput
                {...(input as any)}
                label='Unit Measurements'
                options={[{ value: '1', label: 'Metric system' }]}
                error={(meta.touched && meta.error) || undefined}
                errorLabel='unit measurements'
              />
            );
          }}
        />
      </div>
      <div className='col-sm-6 col-12 mt-0'>
        <Field
          name='region.algorithms'
          validate={required}
          render={({ meta, input }) => {
            return (
              <SelectInput
                {...(input as any)}
                label='Algorithms'
                options={[
                  { value: '1', label: 'South Asia' },
                  { value: '2', label: 'West Africa' }
                ]}
                error={(meta.touched && meta.error) || undefined}
                errorLabel='algorithms'
              />
            );
          }}
        />
      </div>
    </div>
  );
};

export default RegionForm;
