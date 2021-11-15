import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../formFields/TextInput';
import {
  composeValidators,
  convertToCaptilize,
  convertToNumber,
  required,
  validateEmail
} from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../formFields/Radio';
import SelectInput from '../formFields/SelectInput';
import { fetchTimezoneListRequest } from '../../store/user/actions';
import { timezoneListSelector, loadingSelector } from '../../store/user/selectors';

import styles from './UserForm.module.scss';
import APPCONSTANTS from '../../constants/appConstants';

export interface IUserFormValues {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  timezone: { _id: string; description: string };
  gender: string;
  address: string;
}

interface IUserFormProps {
  form: FormApi<any>;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const UserForm = ({ form }: IUserFormProps): React.ReactElement => {
  const formName = 'users';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<IUserFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        address: '',
        gender: ''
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
  const isTmezoneListLoading = useSelector(loadingSelector);
  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FieldArray name={formName} initialValue={initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className='row gx-1dot25'>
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
                      name={`${name}.firstName`}
                      type='text'
                      validate={required}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='First Name'
                          placeholder='Enter First Name'
                          errorLabel='first name'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.lastName`}
                      type='text'
                      validate={required}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Last Name'
                          placeholder='Enter Last Name'
                          errorLabel='last name'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-12'>
                    <Field
                      name={`${name}.gender`}
                      validate={required}
                      render={(props) => (
                        <Radio
                          {...props}
                          fieldLabel='Gender'
                          errorLabel='gender'
                          options={APPCONSTANTS.GENDER_OPTIONS}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.phoneNumber`}
                      type='text'
                      validate={required}
                      parse={convertToNumber}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Phone Number'
                          placeholder='Enter Phone Number'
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
                          placeholder='Select Timezone'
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
                  <div className={`col-12 d-flex justify-content-between mt-dot5 ${isLastChild ? '' : 'mb-2'}`}>
                    {isLastChild ? (
                      <div
                        className='theme-text lh-1dot25 pointer d-flex align-items-center'
                        onClick={() => fields.push({ ...initialValue[0] })}
                      >
                        <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                        Add Another Admin
                      </div>
                    ) : null}
                    {(fields?.length || 0) > 1 ? (
                      <div className='danger-text lh-1dot25 pointer' onClick={() => fields.remove(index)}>
                        <img className='me-dot5' src={BinIcon} alt='' />
                        Remove Admin
                      </div>
                    ) : null}
                    <div className='theme-text lh-1dot25 pointer' onClick={() => resetAdminForm(fields, index)}>
                      <img className='me-dot5' src={ResetIcon} alt='' />
                      Reset Fields
                    </div>
                  </div>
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

export default UserForm;
