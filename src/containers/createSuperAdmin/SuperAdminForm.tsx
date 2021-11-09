import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';

import { ISuperFormValues } from './CreateSuperAdmin';
import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToNumber, required, validateEmail } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../../components/formFields/Radio';

import styles from './CreateSuperAdmin.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import SelectInput from '../../components/formFields/SelectInput';
import { useDispatch, useSelector } from 'react-redux';
import { loadingSelector, timezoneListSelector } from '../../store/user/selectors';
import { fetchTimezoneListRequest } from '../../store/user/actions';

export interface ISuperAdminFormValues {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  timezone: string;
  viewReports: string;
}

interface ISuperAdminFormProps {
  form: FormApi<ISuperFormValues>;
}

/**
 * Form for super admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const SuperAdminForm = ({ form }: ISuperAdminFormProps): React.ReactElement => {
  const formName = 'superAdmins';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<ISuperAdminFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        address: '',
        timezone: '',
        viewReports: ''
      }
    ],
    []
  );
  const timezoneList = useSelector(timezoneListSelector);
  const isTmezoneListLoading = useSelector(loadingSelector);

  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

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
                <div className='pe-1dot5 position-relative '>
                  <div className={`row gx-1dot25 ${isLastChild ? '' : styles.borderBottom}`}>
                    <div className={`col-12  col-lg-6 col-md-12 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                      <Field
                        name={`${name}.email`}
                        type='text'
                        validate={composeValidators(required, validateEmail)}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            placeholder='Enter Email ID'
                            label='Email ID'
                            errorLabel='email ID'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className={`col-12 col-lg-3 col-md-6 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                      <Field
                        name={`${name}.firstName`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            placeholder='Enter First name'
                            label='First Name'
                            errorLabel='first name'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className={`col-12 col-lg-3 col-md-6 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                      <Field
                        name={`${name}.lastName`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            placeholder='Enter Last name'
                            label='Last Name'
                            errorLabel='last name'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className='col-lg-3 col-12 col-md-6'>
                      <Field
                        name={`${name}.phoneNumber`}
                        type='text'
                        validate={composeValidators(required)}
                        parse={convertToNumber}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            placeholder='Enter Phone number'
                            label='Phone Number'
                            errorLabel='phone number'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className='col-lg-3 col-12 col-md-6'>
                      <Field
                        name={`${name}.address`}
                        type='text'
                        placeholder='Enter Address'
                        render={(input) => <TextInput {...input} label='Address' />}
                      />
                    </div>
                    <div className='col-lg-3 col-12 col-md-6'>
                      <Field
                        name={`${name}.timezone`}
                        type='text'
                        validate={composeValidators(required)}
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
                    <div className='col-12 col-lg-3 col-md-6 '>
                      <Field
                        name={`${name}.viewReports`}
                        validate={required}
                        render={(props) => (
                          <Radio
                            {...props}
                            errorLabel='viewReports'
                            fieldLabel='Able to view reports?'
                            options={APPCONSTANTS.VIEW_REPORTS}
                          />
                        )}
                      />
                    </div>
                    <div className='col-12 col-lg-6 col-md-9'>
                      <Field
                        name={`${name}.gender`}
                        validate={required}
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
                    <div>
                      {isLastChild ? (
                        <div
                          className={`theme-text ${styles.addAdmin}`}
                          onClick={() => fields.push({ ...initialValue[0] })}
                        >
                          +
                        </div>
                      ) : (
                        <img
                          className={styles.removeAdmin}
                          src={BinIcon}
                          alt='removeForm'
                          onClick={() => fields.remove(index)}
                        />
                      )}
                      <img
                        className={styles.resetAdmin}
                        src={ResetIcon}
                        alt='resetForm'
                        onClick={() => resetAdminForm(fields, index)}
                      />
                    </div>
                  </div>
                  {isLastChild ? null : <div className={styles.divider} />}
                </div>
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default SuperAdminForm;
