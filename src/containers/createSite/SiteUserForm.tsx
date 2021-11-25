import { useCallback, useEffect } from 'react';
import { Field } from 'react-final-form';
import { useSelector, useDispatch } from 'react-redux';

import APPCONSTANTS from '../../constants/appConstants';
import { timezoneListSelector } from '../../store/user/selectors';
import {
  composeValidators,
  convertToCaptilize,
  validateMobile,
  required,
  validateEmail,
  normalizePhone,
  validateName,
  validateLastName
} from '../../utils/validation';
import TextInput from '../../components/formFields/TextInput';
import Radio from '../../components/formFields/Radio';
import SelectInput from '../../components/formFields/SelectInput';
import { fetchTimezoneListRequest, fetchUserByEmail } from '../../store/user/actions';

interface IProps {
  isFirstChild: boolean;
  name: string;
  isEdit?: boolean;
}

const SiteUserForm = ({ isFirstChild, name, isEdit = false }: IProps): React.ReactElement => {
  const timezoneList = useSelector(timezoneListSelector);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateUser = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      dispatch(fetchUserByEmail(event.target.value));
    },
    [dispatch]
  );

  return (
    <div className='row gx-1dot25'>
      <div className={`col-12 ${isFirstChild ? '' : 'mt-1dot5'}`}>
        <Field
          name={`${name}.email`}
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
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name={`${name}.gender`}
          render={(props) => (
            <Radio {...props} errorLabel='gender' fieldLabel='Gender' options={APPCONSTANTS.GENDER_OPTIONS} />
          )}
        />
      </div>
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
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <Field
          name={`${name}.address`}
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
      <div className='col-12'>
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
              disabled={isEdit}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default SiteUserForm;
