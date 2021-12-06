import React, { useEffect } from 'react';
import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';

import SelectInput from '../formFields/SelectInput';
import TextInput from '../formFields/TextInput';
import { fetchAccountDetailReq, fetchAccountOptionsRequest } from '../../store/account/actions';
import {
  accountOptionsLoadingSelector,
  accountOptionsSelector,
  accountSelector,
  accountsLoadingSelector
} from '../../store/account/selectors';
import {
  composeValidators,
  convertToCaptilize,
  normalizePhone,
  required,
  validateEmail,
  validateEntityName,
  validateFullName,
  validateMobile
} from '../../utils/validation';
import { roleSelector } from '../../store/user/selectors';
import APPCONSTANTS from '../../constants/appConstants';

interface IOperatingUnitFormProps {
  nestingKey?: string;
  isEdit?: boolean;
  form?: FormApi<any>;
}

/**
 * Renders the fields for operatingUnit form
 * @returns {React.ReactElement}
 */
const OperatingUnitForm = ({ nestingKey, isEdit = false, form }: IOperatingUnitFormProps): React.ReactElement => {
  const dispatch = useDispatch();
  const accountOptions = useSelector(accountOptionsSelector);
  const accountOptionsLoading = useSelector(accountOptionsLoadingSelector);
  const { regionId, accountId, tenantId } = useParams<{ regionId?: string; accountId?: string; tenantId: string }>();
  useEffect(() => {
    if (regionId && tenantId && !isEdit) {
      dispatch(fetchAccountOptionsRequest(tenantId));
    }
  }, [dispatch, regionId, tenantId, isEdit]);

  // Logic for account autoselecting when the route is createOuByAccount
  // route is createOuByAccount, if isEdit = false and the route contains accountId param
  const account = useSelector(accountSelector);
  const accountLoading = useSelector(accountsLoadingSelector);
  const role = useSelector(roleSelector);
  const { ROLES } = APPCONSTANTS;
  const showAccountField =
    ROLES.SUPER_ADMIN.role === role.role ||
    ROLES.SUPER_USER.role === role.role ||
    ROLES.REGION_ADMIN.role === role.role;
  useEffect(() => {
    if (showAccountField && !isEdit && accountId && account?._id !== accountId) {
      dispatch(
        fetchAccountDetailReq({
          tenantId,
          _id: accountId,
          is_user_not_required: true
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!isEdit && accountId) {
    const { values: formValues = {} } = form?.getState?.() || {};
    let accountsFormValue = '';
    if (nestingKey) {
      accountsFormValue = (nestingKey.split('.').reduce((a, b: string) => (a as any)[b], formValues) || {}).accounts;
    } else {
      accountsFormValue = formValues.accounts;
    }
    if (!accountsFormValue && account?._id === accountId) {
      form?.change(`${nestingKey ? `${nestingKey}.` : ''}accounts`, account);
    }
  }

  return (
    <div className='row gx-1dot25'>
      <div className='col-12'>
        <Field
          name={`${nestingKey ? `${nestingKey}.` : ''}name`}
          type='text'
          validate={composeValidators(required, validateEntityName)}
          parse={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput {...input} label='Name' errorLabel='name' error={(meta.touched && meta.error) || undefined} />
          )}
        />
      </div>
      {showAccountField && (
        <div className='col-12'>
          <Field
            name={`${nestingKey ? `${nestingKey}.` : ''}accounts`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                {...(input as any)}
                disabled={Boolean(accountId || isEdit)}
                options={accountId || isEdit ? [] : accountOptions}
                loadingOptions={accountOptionsLoading || accountLoading}
                labelKey='name'
                valueKey='_id'
                label='Account'
                errorLabel='account'
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
      )}
      <div className='col-12'>
        <Field
          name={`${nestingKey ? `${nestingKey}.` : ''}email`}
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
      <div className='col-12'>
        <Field
          name={`${nestingKey ? `${nestingKey}.` : ''}address`}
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
      <div className='col-sm-6 col-12'>
        <Field
          name={`${nestingKey ? `${nestingKey}.` : ''}contact_manager_name`}
          type='text'
          validate={validateFullName}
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
          name={`${nestingKey ? `${nestingKey}.` : ''}contact_mobile_number`}
          type='text'
          validate={validateMobile}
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
    </div>
  );
};

export default OperatingUnitForm;
