import React from 'react';
import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import Radio from '../../components/formFields/Radio';
// import Checkbox from '../../components/formFields/Checkbox';
import {
  convertToNumber,
  required,
  validateEmail,
  convertToCaptilize,
  composeValidators,
  validateEntityName,
  normalizePhone
} from '../../utils/validation';
import APPCONSTANTS from '../../constants/appConstants';

const Condition = ({ when, is, children }: any) => (
  <Field name={when} subscription={{ value: true }}>
    {({ input: { value } }) => (value === is ? children : null)}
  </Field>
);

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
          name='account.email'
          type='text'
          validate={validateEmail}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Email ID'
              errorLabel='email ID'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.isRestrict'
          validate={required}
          render={(props) => (
            <Radio
              {...props}
              required={true}
              fieldLabel='Restrict the number of users?'
              errorLabel='the option'
              options={APPCONSTANTS.RESTRICTION_OPTIONS}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Condition when='account.isRestrict' is={APPCONSTANTS.YES}>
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
        </Condition>
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.contact_manager_name'
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Contact Name'
              errorLabel='contact name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.contact_mobile_number'
          type='text'
          parse={normalizePhone}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Contact Number'
              errorLabel='contact number'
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
