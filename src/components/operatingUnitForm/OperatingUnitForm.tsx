import React, { useEffect } from 'react';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';

import SelectInput from '../formFields/SelectInput';
import TextInput from '../formFields/TextInput';
import { fetchAccountOptionsRequest } from '../../store/account/actions';
import { accountOptionsLoadingSelector, accountOptionsSelector } from '../../store/account/selectors';
import {
  composeValidators,
  convertToCaptilize,
  normalizePhone,
  required,
  validateEmail,
  validateEntityName
} from '../../utils/validation';

interface IOperatingUnitFormProps {
  nestingKey?: string;
  isEdit?: boolean;
}

/**
 * Renders the fields for operatingUnit form
 * @returns {React.ReactElement}
 */
const OperatingUnitForm = ({ nestingKey, isEdit = false }: IOperatingUnitFormProps): React.ReactElement => {
  const dispatch = useDispatch();
  const accountOptions = useSelector(accountOptionsSelector);
  const accountOptionsLoading = useSelector(accountOptionsLoadingSelector);
  const { regionId, tenantId } = useParams<{ regionId?: string; tenantId?: string }>();
  useEffect(() => {
    if (regionId && tenantId && !isEdit) {
      dispatch(fetchAccountOptionsRequest(tenantId));
    }
  }, [dispatch, regionId, tenantId, isEdit]);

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
      {Boolean(regionId || isEdit) && (
        <div className='col-12'>
          <Field
            name={`${nestingKey ? `${nestingKey}.` : ''}accounts`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                {...(input as any)}
                disabled={isEdit}
                options={isEdit ? [] : accountOptions}
                loadingOptions={accountOptionsLoading}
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
          name={`${nestingKey ? `${nestingKey}.` : ''}manager_name`}
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Manager Name'
              errorLabel='manager name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name={`${nestingKey ? `${nestingKey}.` : ''}manager_phone_number`}
          type='text'
          parse={normalizePhone}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Manager Phone Number'
              errorLabel='manager phone number'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default OperatingUnitForm;
