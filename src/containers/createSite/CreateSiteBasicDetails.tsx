import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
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
  getSiteAccountDropdownSelector,
  getSiteOperatingUnitDropdownSelector,
  getSiteCountyDropdownSelector,
  getSiteCountyDropdownLoadingSelector,
  getAccountDropdownLoadingSelector,
  getOperatingUnitDropdownLoadingSelector
} from '../../store/site/selectors';
import {
  fetchSiteAccountDropdownRequest,
  fetchSiteCountyDropdownRequest,
  fetchSiteOperaingUnitDropdownRequest,
  clearDropdownValues
} from '../../store/site/actions';
import { ISiteDropdownList } from '../../store/site/types';

interface IMatchParams {
  tenantId: string;
}

interface IAddUserFormProps {
  form: FormApi<ICreateSiteFormValues>;
}

/**
 * Form for Site Basic Details
 * @param param0
 * @returns {React.ReactElement}
 */
const CreateSiteBasicDetails = ({ form }: IAddUserFormProps): React.ReactElement => {
  const dispatch = useDispatch();

  const accountList = useSelector(getSiteAccountDropdownSelector);
  const operatingUnitList = useSelector(getSiteOperatingUnitDropdownSelector);
  const stateList = useSelector(getSiteCountyDropdownSelector);
  const stateListLoading = useSelector(getSiteCountyDropdownLoadingSelector);
  const accountListLoading = useSelector(getAccountDropdownLoadingSelector);
  const operatingUnitListLoading = useSelector(getOperatingUnitDropdownLoadingSelector);

  const { tenantId } = useParams<IMatchParams>();

  useEffect(() => {
    dispatch(fetchSiteAccountDropdownRequest({ tenantId }));
    dispatch(fetchSiteCountyDropdownRequest());
    return () => {
      dispatch(clearDropdownValues());
    };
  }, [dispatch, tenantId]);

  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.name'
          type='text'
          validate={composeValidators(required, validateText, minLength(2))}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Name'
              placeholder='Enter Name'
              errorLabel='name'
              error={(meta.touched && meta.error) || undefined}
            />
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
              placeholder='Select Type'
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
          name='site.accounts'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Account'
              placeholder='Select Account'
              errorLabel='account'
              valueKey='tenant_id'
              labelKey='name'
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
                dispatch(fetchSiteOperaingUnitDropdownRequest({ tenantId: value.tenant_id }));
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
              placeholder='Select Operating Unit'
              errorLabel='operating unit'
              valueKey='tenant_id'
              labelKey='name'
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
            <TextInput
              {...input}
              required={true}
              placeholder='Enter Address 1'
              label='Address'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
        <Field
          name='site.address_2'
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label=''
              required={false}
              placeholder='Enter Address 2'
              error={(meta.touched && meta.error) || undefined}
            />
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
              placeholder='Enter Operating City'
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
              placeholder='Enter Pin code'
              errorLabel='pin code'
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
              placeholder='Enter Location'
              errorLabel='location'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default CreateSiteBasicDetails;
