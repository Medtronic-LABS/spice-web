import { Field } from 'react-final-form';

import Radio from '../../components/formFields/Radio';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import { ITimezone } from '../../store/user/types';
import {
  composeValidators, required, validateEmail, maxLength,
  convertToNumber
} from '../../utils/validation';
import styles from './Region.module.scss';

const EditRegionAdminForm = ({ timezoneList }: { timezoneList: ITimezone[] }) => {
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
          name='last_name'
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
          name='gender'
          validate={required}
          type='radio'
          value='male'
          render={({ input }) => <Radio {...input} label='Male' />}
        />
        <Field
          name='gender'
          validate={required}
          type='radio'
          value='female'
          render={({ input }) => (
            <Radio {...input} label='Female' />
          )}
        />
        <Field
          name='gender'
          validate={required}
          type='radio'
          value='other'
          render={({ input }) => <Radio {...input} label='Other' />}
        />
        <div
          className={`mt-dot25 ${styles.genderError} ${styles.danger}`}
        >
          {/* {regionAdminErrors[index]?.gender &&
                            form?.getState()?.submitFailed
                            ? 'Please select gender'
                            : ''} */}
        </div>
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='country_code'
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
          name='phone_number'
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
          name='address'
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
          name='timezone'
          type='text'
          validate={composeValidators(required)}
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
    </div>
  );
};

export default EditRegionAdminForm;
