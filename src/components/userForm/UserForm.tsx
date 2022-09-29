import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../formFields/TextInput';
import {
  composeValidators,
  convertToCaptilize,
  required,
  validateName,
  validateLastName,
  normalizePhone,
  validateMobile,
  convertToNumber
} from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import Radio from '../formFields/Radio';
import SelectInput from '../formFields/SelectInput';
import { fetchTimezoneListRequest, fetchCountryListRequest } from '../../store/user/actions';
import { timezoneListSelector, loadingSelector, countryListSelector } from '../../store/user/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import PlusIcon from '../../assets/images/plus_blue.svg';
import { IAdminsFormValues } from '../../typings/global';
import EmailField from '../formFields/EmailField';
import { IUser } from '../../store/user/types';
import Checkbox from '../formFields/Checkbox';

export interface IUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  timezone: { _id: string; description: string };
  gender: string;
  country: { country_code: string };
}

interface IUserFormProps {
  form: FormApi<any>;
  initialEditValue?: any;
  disableOptions?: boolean;
  isEdit?: boolean;
  isSiteUser?: boolean;
  isDropdownDisable?: boolean;
  parentOrgId?: string;
  tenantId?: string;
  entityName?: string;
  enableAutoPopulate?: boolean;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const UserForm = ({
  form,
  initialEditValue,
  disableOptions = false,
  isEdit,
  isSiteUser = false,
  isDropdownDisable = false,
  parentOrgId,
  tenantId,
  entityName,
  enableAutoPopulate
}: IUserFormProps): React.ReactElement => {
  const idRefs = useRef([new Date().getTime()]);
  const formName = 'users';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<IAdminsFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        gender: ''
      }
    ],
    []
  );

  const isFormInvalid = form?.getState()?.errors?.[formName]?.length;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<any>>>(() => [initialEditValue], []);

  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

  const timezoneList = useSelector(timezoneListSelector);
  const isTmezoneListLoading = useSelector(loadingSelector);
  const countryList = useSelector(countryListSelector);
  const isCountryListLoading = useSelector(loadingSelector);

  const [autoFetched, setAutoFetched] = useState(false);

  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    dispatch(fetchCountryListRequest());
    return () => {
      setAutoFetched(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const autoPopulateUserData = (user: any, index: number) => {
    form.batch(() => {
      form.change(`${formName}[${index}]._id`, user._id);
      form.change(`${formName}[${index}].first_name`, user.first_name);
      form.change(`${formName}[${index}].last_name`, user.last_name);
      form.change(`${formName}[${index}].gender`, user.gender);
      form.change(`${formName}[${index}].timezone`, user.timezone);
      form.change(`${formName}[${index}].phone_number`, user.phone_number);
      form.change(`${formName}[${index}].country`, { country_code: user.country_code });
      form.change(
        `${formName}[${index}].role_name`,
        APPCONSTANTS.SITE_ROLES.find((roles) => roles.value === user.roleNames[0] || user.role_name)
      );
      setAutoFetched(true);
    });
  };

  return (
    <>
      <FieldArray name={formName} initialValue={isEdit ? initialEditData : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            const emailFieldRef = React.createRef<{ resetEmailField?: () => void }>();
            return (
              <span key={`form_${idRefs.current[index]}`}>
                <div className='row gx-1dot25'>
                  <Field name={`${name}._id`} render={() => null} />{' '}
                  {/** A hidden field to store user' id if user is auto populated */}
                  <div className={`col-12 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                    <EmailField
                      ref={emailFieldRef}
                      formName={formName}
                      index={index}
                      name={name}
                      isEdit={isEdit}
                      form={form}
                      parentOrgId={parentOrgId}
                      tenantId={tenantId}
                      entityName={entityName}
                      enableAutoPopulate={enableAutoPopulate}
                      onFindExistingUser={(user: IUser) => autoPopulateUserData(user, index)}
                    />
                  </div>
                  <div className='col-sm-6 col-12'>
                    <Field
                      name={`${name}.first_name`}
                      type='text'
                      validate={composeValidators(required, validateName)}
                      format={convertToCaptilize}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='First Name'
                          errorLabel='first name'
                          maxLength={APPCONSTANTS.FIRST_NAME_LENGTH}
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
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          label='Last Name'
                          errorLabel='last name'
                          maxLength={APPCONSTANTS.LAST_NAME_LENGTH}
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
                          fieldLabel='Gender'
                          errorLabel='gender'
                          options={APPCONSTANTS.GENDER_OPTIONS}
                        />
                      )}
                    />
                  </div>
                  {isDropdownDisable ? (
                    <div className='col-sm-6 col-12'>
                      <Field
                        name={`${name}.country_code`}
                        type='text'
                        validate={required}
                        parse={convertToNumber}
                        format={(value: string) => (value ? `+${value}` : '')}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            label='Country Code'
                            errorLabel='country code'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                  ) : (
                    <div className='col-sm-6 col-12'>
                      <Field
                        name={`${name}.country`}
                        type='text'
                        validate={required}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Country Code'
                            errorLabel='country code'
                            labelKey='country_code'
                            valueKey='country_code'
                            appendPlus={true}
                            options={countryList}
                            loadingOptions={isCountryListLoading}
                            error={(meta.touched && meta.error) || undefined}
                            isModel={true}
                          />
                        )}
                      />
                    </div>
                  )}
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
                          isModel={true}
                        />
                      )}
                    />
                  </div>
                  {isSiteUser && (
                    <>
                      <div className='col-6'>
                        <Field
                          name={`${name}.role_name`}
                          type='text'
                          validate={required}
                          render={({ input, meta }) => (
                            <SelectInput
                              {...(input as any)}
                              label='Role'
                              errorLabel='role'
                              options={APPCONSTANTS.SITE_ROLES}
                              disabled={isEdit ? isEdit : autoFetched}
                              error={(meta.touched && meta.error) || undefined}
                              onChange={(v) => {
                                if (!isEdit || !autoFetched) {
                                  input.onChange(v);
                                }
                              }}
                            />
                          )}
                        />
                      </div>
                      <div className='col-6'>
                        <Field
                          name={`${name}.is_redrisk`}
                          type='checkbox'
                          render={({ input }) => <Checkbox switchCheckbox={true} label='Red Risk' {...input} />}
                        />
                      </div>
                    </>
                  )}
                  {!disableOptions && (
                    <div className={`col-12 d-flex justify-content-between mt-0dot5 ${isLastChild ? '' : 'mb-2'}`}>
                      {isLastChild && (
                        <div
                          className={`theme-text lh-1dot25 pointer d-flex align-items-center ${
                            isFormInvalid ? 'not-allowed' : ''
                          }`}
                          onClick={
                            isFormInvalid
                              ? undefined
                              : () => {
                                  idRefs.current.push(new Date().getTime());
                                  fields.push({ ...initialValue[0] });
                                }
                          }
                        >
                          <img className='me-0dot5' src={PlusIcon} alt='' />
                          {isSiteUser ? 'Add Another User' : 'Add Another Admin'}
                        </div>
                      )}
                      {Number(fields?.length) > 1 && (
                        <div
                          className='danger-text lh-1dot25 pointer'
                          onClick={() => {
                            idRefs.current = idRefs.current.filter((id) => idRefs.current[index] !== id);
                            fields.remove(index);
                          }}
                        >
                          <img className='me-0dot5' src={BinIcon} alt='' />
                          {isSiteUser ? 'Remove User' : 'Remove Admin'}
                        </div>
                      )}
                      <div
                        className='theme-text lh-1dot25 pointer'
                        onClick={() => {
                          emailFieldRef.current?.resetEmailField?.();
                          resetAdminForm(fields, index);
                        }}
                      >
                        <img className='me-0dot5' src={ResetIcon} alt='' />
                        Reset Fields
                      </div>
                    </div>
                  )}
                </div>
                {!isLastChild && <div className='divider mx-neg-1dot25' />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default UserForm;
