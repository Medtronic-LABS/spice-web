import { FormApi } from 'final-form';
import { useMemo, useCallback } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useSelector } from 'react-redux';

import { ITimezone } from '../../store/user/types';
import APPCONSTANTS from '../../constants/appConstants';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import {
  composeValidators,
  convertToCaptilize,
  convertToNumber,
  required,
  validateEmail
} from '../../utils/validation';
import TextInput from '../../components/formFields/TextInput';
import Radio from '../../components/formFields/Radio';
import SelectInput, { ISelectOption } from '../../components/formFields/SelectInput';
import { timezoneListSelector } from '../../store/user/selectors';

import { ICreateSiteFormValues } from './CreateSite';

export interface IAddUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  gender: string;
  phone_number: string;
  timezone: ITimezone;
  address: string;
  role_name: ISelectOption;
}

interface IAddUserFormProps {
  form: FormApi<ICreateSiteFormValues>;
}

const SiteUser = ({ form }: IAddUserFormProps): React.ReactElement => {
  const formName = 'users';
  const initialValue = useMemo<Array<Partial<IAddUserFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        gender: '',
        address: ''
      }
    ],
    []
  );

  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

  const timezoneList = useSelector(timezoneListSelector);

  return (
    <>
      <FieldArray name={formName} initialValue={initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className={`row gx-1dot25 ${isLastChild ? '' : 'borderBottom'}`}>
                  <div className={`col-12 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                    <Field
                      name={`${name}.email`}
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
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.first_name`}
                      type='text'
                      validate={required}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='First Name'
                          placeholder='Enter First name'
                          errorLabel='first name'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.last_name`}
                      type='text'
                      validate={required}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Last Name'
                          placeholder='Enter Last name'
                          errorLabel='last name'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.gender`}
                      render={(props) => (
                        <Radio
                          {...props}
                          errorLabel='gender'
                          fieldLabel='Gender'
                          options={APPCONSTANTS.GENDER_OPTIONS}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.phone_number`}
                      type='text'
                      parse={convertToNumber}
                      validate={required}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Phone Number'
                          placeholder='Enter Phone number'
                          errorLabel='phone number'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.timezone`}
                      type='text'
                      validate={required}
                      render={({ input, meta }) => (
                        <SelectInput
                          {...(input as any)}
                          label='Timezone'
                          errorLabel='timezone'
                          labelKey='description'
                          valueKey='_id'
                          options={timezoneList}
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-12'>
                    <Field
                      name={`${name}.address`}
                      type='text'
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          required={false}
                          placeholder='Enter Address'
                          label='Address'
                          errorLabel='address'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-12'>
                    <Field
                      name={`${name}.role_name`}
                      type='text'
                      validate={required}
                      render={({ input, meta }) => (
                        <SelectInput
                          {...(input as any)}
                          label='Role'
                          errorLabel='role'
                          placeholder='Choose Role Type'
                          options={APPCONSTANTS.SITE_ROLES}
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className={`col-12 d-flex justify-content-between mt-dot5 ${isLastChild ? '' : 'mb-2'}`}>
                    {isLastChild ? (
                      <div
                        className='theme-text lh-1dot25 pointer d-flex align-items-center'
                        onClick={() => fields.push({ ...initialValue[0] })}
                      >
                        <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                        Add User
                      </div>
                    ) : (
                      <div className='danger-text lh-1dot25 pointer' onClick={() => fields.remove(index)}>
                        <img className='me-dot5' src={BinIcon} alt='' />
                        Remove User
                      </div>
                    )}
                    <div className='theme-text lh-1dot25 pointer' onClick={() => resetAdminForm(fields, index)}>
                      <img className='me-dot5' src={ResetIcon} alt='' />
                      Reset Fields
                    </div>
                  </div>
                </div>
                {isLastChild ? null : <div className='divider' />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default SiteUser;
