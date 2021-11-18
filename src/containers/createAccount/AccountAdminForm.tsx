import { FormApi } from 'final-form';
import React, { useCallback, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useSelector } from 'react-redux';

import { IAccountFormValues } from './CreateAccount';
import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  required,
  validateEmail,
  convertToCaptilize,
  validateName,
  validateLastName,
  normalizePhone,
  validateMobile
} from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../../components/formFields/Radio';
import SelectInput from '../../components/formFields/SelectInput';
import { timezoneListSelector, loadingSelector } from '../../store/user/selectors';

import styles from './CreateAccount.module.scss';
import APPCONSTANTS from '../../constants/appConstants';

export interface IAccountAdminFormValues {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  timezone: { _id: string; description: string };
  gender: string;
  address: string;
}

interface IAccountAdminFormProps {
  form: FormApi<IAccountFormValues>;
  initialEditValue?: any;
  isAddMore?: boolean;
  isEdit?: boolean;
}

/**
 * Form for account admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const AccountAdminForm = ({
  form,
  initialEditValue,
  isAddMore,
  isEdit
}: IAccountAdminFormProps): React.ReactElement => {
  const formName = 'accountAdmins';
  const initialValue = useMemo<Array<Partial<IAccountAdminFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        country_code: '',
        address: '',
        gender: ''
      }
    ],
    []
  );

  const initialEditData = useMemo<Array<Partial<IAccountAdminFormValues>>>(
    () => [{ ...initialEditValue }],
    [initialEditValue]
  );
  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

  const timezoneList = useSelector(timezoneListSelector);
  const isTmezoneListLoading = useSelector(loadingSelector);

  return (
    <>
      <FieldArray name={formName} initialValue={isEdit ? initialEditData : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className={`row gx-1dot25 ${isLastChild ? '' : styles.borderBottom}`}>
                  <div className={`col-12 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                    <Field
                      name={`${name}.email`}
                      type='text'
                      validate={composeValidators(required, validateEmail)}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Email ID'
                          errorLabel='email ID'
                          disabled={isEdit || false}
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.first_name`}
                      type='text'
                      validate={composeValidators(required, validateName)}
                      format={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='First Name'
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
                      validate={composeValidators(required, validateLastName)}
                      format={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Last Name'
                          errorLabel='last name'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-12'>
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
                      validate={composeValidators(required, validateMobile)}
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Phone Number'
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
                          loadingOptions={isTmezoneListLoading}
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
                          label='Address'
                          errorLabel='address'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  {isAddMore ? null : (
                    <div className={`col-12 d-flex justify-content-between mt-dot5 ${isLastChild ? '' : 'mb-2'}`}>
                      {isLastChild ? (
                        <div
                          className='theme-text lh-1dot25 pointer d-flex align-items-center'
                          onClick={() => fields.push({ ...initialValue[0] })}
                        >
                          <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                          Add Another Admin
                        </div>
                      ) : (
                        <div className='danger-text lh-1dot25 pointer' onClick={() => fields.remove(index)}>
                          <img className='me-dot5' src={BinIcon} alt='' />
                          Remove Admin
                        </div>
                      )}
                      <div className='theme-text lh-1dot25 pointer' onClick={() => resetAdminForm(fields, index)}>
                        <img className='me-dot5' src={ResetIcon} alt='' />
                        Reset Fields
                      </div>
                    </div>
                  )}
                </div>
                {isLastChild ? null : <div className={styles.divider} />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default AccountAdminForm;
