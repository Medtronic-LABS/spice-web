import { Field } from 'react-final-form';

import Radio from '../../components/formFields/Radio';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import APPCONSTANTS from '../../constants/appConstants';
import { ITimezone } from '../../store/user/types';
import {
  composeValidators,
  required,
  validateEmail,
  convertToCaptilize,
  validateName,
  validateLastName,
  validateMobile,
  normalizePhone
} from '../../utils/validation';

const EditRegionAdminForm = ({ timezoneList, isEdit }: { timezoneList: ITimezone[]; isEdit: boolean }) => {
  return (
    <div className='row'>
      <div className='col-12'>
        <Field
          name='email'
          type='text'
          validate={composeValidators(required, validateEmail)}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Email ID'
              disabled={isEdit}
              errorLabel='email ID'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='first_name'
          type='text'
          validate={composeValidators(required, validateName)}
          format={convertToCaptilize}
          parse={convertToCaptilize}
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
          name='last_name'
          type='text'
          validate={composeValidators(required, validateLastName)}
          format={convertToCaptilize}
          parse={convertToCaptilize}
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
        <Field
          name='gender'
          render={(props) => (
            <Radio {...props} errorLabel='gender' fieldLabel='Gender' options={APPCONSTANTS.GENDER_OPTIONS} />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='timezone'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Timezone'
              errorLabel='timezone'
              options={timezoneList}
              valueKey='_id'
              labelKey='description'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='phone_number'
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
      <div className='col-12'>
        <Field
          name='address'
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Address'
              errorLabel='address'
              required={false}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default EditRegionAdminForm;
