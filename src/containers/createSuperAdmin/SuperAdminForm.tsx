import { FormApi } from 'final-form';
import React, { useCallback, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';

import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  convertToCaptilize,
  convertToNumber,
  required,
  validateEmail
} from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../../components/formFields/Radio';

import styles from './CreateSuperAdmin.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import SelectInput from '../../components/formFields/SelectInput';
import { useSelector } from 'react-redux';
import { timezoneListSelector } from '../../store/user/selectors';
import { ISuperAdminFormValues } from '../../store/superAdmin/types';
import CustomTooltip from '../../components/tooltip';

interface ISuperAdminFormProps {
  form: FormApi<{ superAdmins: ISuperAdminFormValues[] }>;
}

/**
 * Form for super admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const SuperAdminForm = ({ form }: ISuperAdminFormProps): React.ReactElement => {
  const formName = 'superAdmins';
  const initialValue = useMemo<Array<Partial<ISuperAdminFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        address: '',
        is_report_admin: APPCONSTANTS.NO
      }
    ],
    []
  );
  const timezoneList = useSelector(timezoneListSelector);

  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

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
                        name={`${name}.first_name`}
                        type='text'
                        validate={required}
                        parse={convertToCaptilize}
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
                        name={`${name}.last_name`}
                        type='text'
                        validate={required}
                        parse={convertToCaptilize}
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
                    <div className='col-12 col-lg-3 col-md-6'>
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
                    <div className='col-12 col-lg-3 col-md-6 '>
                      <Field
                        name={`${name}.is_report_admin`}
                        validate={required}
                        required={true}
                        render={(props) => (
                          <Radio
                            {...props}
                            errorLabel='view reports'
                            fieldLabel='Able to view reports?'
                            options={APPCONSTANTS.VIEW_REPORTS}
                          />
                        )}
                      />
                    </div>
                    <div className='col-lg-3 col-12 col-md-6'>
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
                    <div className='col-lg-3 col-12 col-md-6'>
                      <Field
                        name={`${name}.phone_number`}
                        type='text'
                        validate={required}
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
                    <div className='col-lg-6 col-12 col-md-12'>
                      <Field
                        name={`${name}.address`}
                        type='text'
                        render={({ input }) => (
                          <TextInput {...input} label='Address' required={false} placeholder='Enter Address' />
                        )}
                      />
                    </div>
                    <div>
                      {isLastChild ? (
                        <div
                          className={`theme-text ${styles.addIcon}`}
                          onClick={() => fields.push({ ...initialValue[0] })}
                        >
                          <CustomTooltip title='Add'>+</CustomTooltip>
                        </div>
                      ) : (
                        <div className={styles.removeIcon}>
                          <CustomTooltip title='Delete'>
                            <img src={BinIcon} alt='removeForm' onClick={() => fields.remove(index)} />
                          </CustomTooltip>
                        </div>
                      )}
                      <div className={styles.resetIcon}>
                        <CustomTooltip title='Reset'>
                          <img src={ResetIcon} alt='resetForm' onClick={() => resetAdminForm(fields, index)} />
                        </CustomTooltip>
                      </div>
                    </div>
                  </div>
                  {isLastChild ? null : <div className='divider' />}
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
