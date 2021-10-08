import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import { IRegionFormValues } from './CreateRegion';
import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  convertToNumber,
  maxLength,
  required,
  validateEmail
} from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../../components/formFields/Radio';
import SelectInput, {
  ISelectOption
} from '../../components/formFields/SelectInput';
import { fetchTimezoneListRequest } from '../../store/user/actions';
import {
  timezoneListSelector,
  loadingSelector
} from '../../store/user/selectors';

import styles from './CreateRegion.module.scss';

export interface IRegionAdminFormValues {
  email: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  phoneNumber: string;
  timezone: ISelectOption;
  gender: string;
  address: string;
}

interface IRegionAdminFormProps {
  form: FormApi<IRegionFormValues>;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const RegionAdminForm = ({
  form
}: IRegionAdminFormProps): React.ReactElement => {
  const formName = 'regionAdmins';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<IRegionAdminFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        countryCode: '',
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

  const regionAdminErrors = form?.getState()?.errors?.regionAdmin || [];

  const timezoneList = useSelector(timezoneListSelector);
  const isTmezoneListLoading = useSelector(loadingSelector);
  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timezoneListOptions = useMemo(() => {
    return timezoneList?.map(({ description, _id }) => ({
      value: _id,
      label: description
    }));
  }, [timezoneList]);

  return (
    <>
      <FieldArray name={formName} initialValue={initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div
                  className={`row gx-1dot25 ${
                    isLastChild ? '' : styles.borderBottom
                  }`}
                >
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
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.firstName`}
                      type='text'
                      validate={composeValidators(required)}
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
                      name={`${name}.lastName`}
                      type='text'
                      validate={composeValidators(required)}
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
                    <div className={`mb-1 ${styles.genderLabel}`}>Gender</div>
                    <Field
                      name={`${name}.gender`}
                      validate={required}
                      type='radio'
                      value='male'
                      render={({ input }) => <Radio {...input} label='Male' />}
                    />
                    <Field
                      name={`${name}.gender`}
                      validate={required}
                      type='radio'
                      value='female'
                      render={({ input }) => (
                        <Radio {...input} label='Female' />
                      )}
                    />
                    <Field
                      name={`${name}.gender`}
                      validate={required}
                      type='radio'
                      value='other'
                      render={({ input }) => <Radio {...input} label='Other' />}
                    />
                    <div
                      className={`mt-dot25 ${styles.genderError} ${styles.danger}`}
                    >
                      {regionAdminErrors[index]?.gender &&
                      form?.getState()?.submitFailed
                        ? 'Please select gender'
                        : ''}
                    </div>
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.countryCode`}
                      validate={composeValidators(required, maxLength(4))}
                      parse={convertToNumber}
                      render={({ meta, input }) => {
                        return (
                          <TextInput
                            {...(input as any)}
                            label='Country Code'
                            error={(meta.touched && meta.error) || undefined}
                            errorLabel='country code'
                          />
                        );
                      }}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.phoneNumber`}
                      type='text'
                      validate={composeValidators(required)}
                      parse={convertToNumber}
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
                  <div className='col-12'>
                    <Field
                      name={`${name}.address`}
                      type='text'
                      validate={composeValidators(required)}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Address'
                          errorLabel='address'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.timezone`}
                      type='text'
                      validate={composeValidators(required)}
                      render={({ input, meta }) => (
                        <SelectInput
                          {...(input as any)}
                          label='Timezone'
                          errorLabel='timezone'
                          options={timezoneListOptions}
                          loadingOptions={isTmezoneListLoading}
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div
                    className={`col-12 d-flex justify-content-between mt-dot5 ${
                      isLastChild ? '' : 'mb-2'
                    }`}
                  >
                    {isLastChild ? (
                      <div
                        className='theme-text lh-1dot25 pointer d-flex align-items-center'
                        onClick={() => fields.push({ ...initialValue[0] })}
                      >
                        <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                        Add Another Admin
                      </div>
                    ) : (
                      <div
                        className='danger-text lh-1dot25 pointer'
                        onClick={() => fields.remove(index)}
                      >
                        <img className='me-dot5' src={BinIcon} alt='' />
                        Remove Admin
                      </div>
                    )}
                    <div
                      className='theme-text lh-1dot25 pointer'
                      onClick={() => resetAdminForm(fields, index)}
                    >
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

export default RegionAdminForm;
