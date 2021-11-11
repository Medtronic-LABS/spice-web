import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToNumber, required, validateEmail } from '../../utils/validation';
import SelectInput from '../../components/formFields/SelectInput';
import APPCONSTANTS from '../../constants/appConstants';

const CreateSiteBasicDetails = (): React.ReactElement => {
  const typeList: any[] = [];
  const isTypeLoading = false;
  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.name'
          type='text'
          validate={required}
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
          name={`site.type`}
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
              required={false}
              placeholder='Enter Email ID'
              errorLabel='email ID'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.account'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Account'
              placeholder='Select Account'
              errorLabel='account'
              options={APPCONSTANTS.SITE_TYPE}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name={`site.operating_unit`}
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Operating Unit'
              placeholder='Select Operating Unit'
              errorLabel='operating unit'
              options={APPCONSTANTS.SITE_TYPE}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name='site.address_1'
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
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
          name={`site.state`}
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='State'
              errorLabel='state'
              labelKey='State'
              valueKey='_id'
              options={typeList}
              loadingOptions={isTypeLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name={`site.operatingcity`}
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Operating City'
              errorLabel='operating city'
              labelKey='operating city'
              valueKey='_id'
              options={typeList}
              loadingOptions={isTypeLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='site.pin_code'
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
