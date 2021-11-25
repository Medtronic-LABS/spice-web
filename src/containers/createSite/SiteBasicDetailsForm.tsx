import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useSelector, useDispatch } from 'react-redux';
import { useCallback, useEffect } from 'react';
import { OnChange } from 'react-final-form-listeners';

import TextInput from '../../components/formFields/TextInput';
import {
  composeValidators,
  convertToNumber,
  required,
  validateEmail,
  validateText,
  minLength,
  convertToCaptilize
} from '../../utils/validation';
import SelectInput from '../../components/formFields/SelectInput';
import APPCONSTANTS from '../../constants/appConstants';

import { ICreateSiteFormValues } from './CreateSite';
import {
  siteAccountDropdownSelector,
  siteOperatingUnitDropdownSelector,
  siteCountyDropdownSelector,
  siteCountyDropdownLoadingSelector,
  accountDropdownLoadingSelector,
  operatingUnitDropdownLoadingSelector,
  cultureDropdownSelector,
  cultureDropdownLoadingSelector
} from '../../store/site/selectors';
import {
  fetchSiteAccountDropdownRequest,
  fetchSiteCountyDropdownRequest,
  fetchSiteOperatingUnitDropdownRequest,
  clearDropdownValues,
  fetchCultureDropdownRequest
} from '../../store/site/actions';
import { ISiteDropdownList } from '../../store/site/types';
import { fetchUserByEmail } from '../../store/user/actions';
import { useParams } from 'react-router-dom';

interface IAddUserFormProps {
  form: FormApi<ICreateSiteFormValues>;
  tenantId: string;
  isEdit?: boolean;
}

interface IMatchParams {
  regionId?: string;
  ouId?: string;
  accountId?: string;
}

/**
 * Form for Site Basic Details
 * @param param0
 * @returns {React.ReactElement}
 */
const SiteBasicDetailsForm = ({
  form,
  tenantId,
  isEdit = false
}: IAddUserFormProps & IMatchParams): React.ReactElement => {
  const dispatch = useDispatch();

  const { accountId, ouId } = useParams<IMatchParams>();

  const accountList = useSelector(siteAccountDropdownSelector);
  const operatingUnitList = useSelector(siteOperatingUnitDropdownSelector);
  const stateList = useSelector(siteCountyDropdownSelector);
  const cultureList = useSelector(cultureDropdownSelector);
  const stateListLoading = useSelector(siteCountyDropdownLoadingSelector);
  const accountListLoading = useSelector(accountDropdownLoadingSelector);
  const operatingUnitListLoading = useSelector(operatingUnitDropdownLoadingSelector);
  const cultureListLoading = useSelector(cultureDropdownLoadingSelector);

  useEffect(() => {
    dispatch(fetchSiteAccountDropdownRequest({ tenantId }));
    dispatch(fetchSiteCountyDropdownRequest());
    dispatch(fetchCultureDropdownRequest());
    if (accountId) {
      dispatch(fetchSiteOperatingUnitDropdownRequest({ tenantId }));
    }
    return () => {
      dispatch(clearDropdownValues());
    };
  }, [dispatch, tenantId, accountId]);

  const validateUser = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      dispatch(fetchUserByEmail(event.target.value));
    },
    [dispatch]
  );

  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.name'
          type='text'
          validate={composeValidators(required, validateText, minLength(2))}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput {...input} label='Name' errorLabel='name' error={(meta.touched && meta.error) || undefined} />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.site_type'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Type'
              errorLabel='type'
              options={APPCONSTANTS.SITE_TYPE}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='site.email'
          type='text'
          validate={composeValidators(required, validateEmail)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              onBlur={validateUser}
              label='Email ID'
              errorLabel='email ID'
              disabled={isEdit}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.accounts'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Account'
              errorLabel='account'
              valueKey={isEdit ? '_id' : 'tenant_id'}
              labelKey='name'
              disabled={isEdit}
              options={accountList}
              loadingOptions={accountListLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
        <OnChange name='site.accounts'>
          {(value: ISiteDropdownList) => {
            try {
              if (value?.tenant_id) {
                dispatch(fetchSiteOperatingUnitDropdownRequest({ tenantId: value.tenant_id }));
              }
              form.change('site.operatingunit' as keyof ICreateSiteFormValues, undefined);
            } catch (e) {
              if (e instanceof Error) {
                // tslint:disable-next-line: no-console
                console.log(e);
              }
            }
          }}
        </OnChange>
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.operatingunit'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Operating Unit'
              errorLabel='operating unit'
              valueKey={isEdit ? '_id' : 'tenant_id'}
              labelKey='name'
              disabled={isEdit}
              options={operatingUnitList}
              loadingOptions={operatingUnitListLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='site.address_1'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <TextInput {...input} required={true} label='Address' error={(meta.touched && meta.error) || undefined} />
          )}
        />
        <Field
          name='site.address_2'
          type='text'
          render={({ input, meta }) => (
            <TextInput {...input} label='' required={false} error={(meta.touched && meta.error) || undefined} />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name={`site.county`}
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='State'
              errorLabel='state'
              labelKey='name'
              valueKey='_id'
              options={stateList}
              loadingOptions={stateListLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.city'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Operating City'
              errorLabel='operating city'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.postal_code'
          type='text'
          validate={required}
          parse={convertToNumber}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Pincode'
              errorLabel='pin code'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.culture'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Culture'
              errorLabel='culture'
              valueKey='_id'
              labelKey='name'
              options={cultureList}
              loadingOptions={cultureListLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='site.location'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Location'
              errorLabel='location'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default SiteBasicDetailsForm;
