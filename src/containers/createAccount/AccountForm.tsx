import React from 'react';
import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import {
  convertToNumber,
  required,
  convertToCaptilize,
  composeValidators,
  validateEntityName
} from '../../utils/validation';

/**
 * Renders the fields for account form
 * @returns {React.ReactElement}
 */
const AccountForm = (): React.ReactElement => {
  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.name'
          type='text'
          validate={composeValidators(required, validateEntityName)}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Account Name'
              errorLabel='account name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.max_no_of_users'
          type='text'
          parse={convertToNumber}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Maximum No.of users'
              errorLabel='Maximum No.of users'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      {/* <div className='col-12'>
        <div className='mb-dot5 input-field-label'>Clinical Workflows involved</div>
        <div className='row'>
          <div className='col-sm-6 col-12'>
            <Field
              name={'account.workflow'}
              type='checkbox'
              value='Hypertension'
              render={({ input }) => <Checkbox label='Hypertension' {...input} />}
            />
          </div>
          <div className='col-sm-6 col-12'>
            <Field
              name={'account.workflow'}
              type='checkbox'
              value='Diabetes'
              render={({ input }) => <Checkbox label='Diabetes' {...input} />}
            />
          </div>
          <div className='col-sm-6 col-12'>
            <Field
              name={'account.workflow'}
              type='checkbox'
              value='Mental Health'
              render={({ input }) => <Checkbox label='Mental Health' {...input} />}
            />
          </div>
          <div className='col-sm-6 col-12'>
            <Field
              name={'account.workflow'}
              type='checkbox'
              value='Pregnancy'
              render={({ input }) => <Checkbox label='Pregnancy' {...input} />}
            />
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default AccountForm;
