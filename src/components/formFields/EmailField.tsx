import { FormApi } from 'final-form';
import { useCallback, useRef, useState } from 'react';
import { Field, FieldRenderProps } from 'react-final-form';
import { useDispatch } from 'react-redux';
import APPCONSTANTS from '../../constants/appConstants';

import { fetchUserByEmail } from '../../store/user/actions';
import { IUser } from '../../store/user/types';
import { composeValidators, required, validateEmail } from '../../utils/validation';
import { IUserFormValues } from '../userForm/UserForm';
import TextInput from './TextInput';

const EmailField = ({
  isEdit,
  name,
  form,
  formName,
  index
}: {
  isEdit: boolean | undefined;
  name: string;
  form: FormApi<any>;
  formName: string;
  index: number;
}) => {
  const currentEmail = useRef(
    (() => {
      try {
        return form?.getState().values[formName][index].email;
      } catch (e) {
        console.error(e);
        return '';
      }
    })()
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lastCheckedEmail = useRef<string>(currentEmail.current);
  const dispatch = useDispatch();
  const alreadyExistError = APPCONSTANTS.EMAIL_ALREADY_EXISTS_ERR_MSG;
  const duplicationError = APPCONSTANTS.EMAIL_DUPLICATION_ERR_MSG;

  const validateUser = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const email = event.target.value;
      if (email && !validateEmail(email) && lastCheckedEmail.current !== email) {
        setLoading(true);
        dispatch(
          fetchUserByEmail(
            email,
            (data: IUser) => {
              setError('_id' in data ? alreadyExistError : '');
              setLoading(false);
              lastCheckedEmail.current = email;
              form.change?.(event.target.name, email + ' '); // to trigger onchange space added
              form.change?.(event.target.name, email);
            },
            () => {
              setLoading(false);
              lastCheckedEmail.current = email;
              form.change?.(event.target.name, email + ' '); // to trigger onchange space added
              form.change?.(event.target.name, email);
            }
          )
        );
      }
    },
    [dispatch, alreadyExistError, form]
  );

  const validateDuplication = (value: string) => {
    try {
      if (lastCheckedEmail.current !== value) {
        return '';
      }
      let smallestDuplicateIndex: number = -1;
      const users = form?.getState().values[formName];
      let count = 0;
      users.forEach(({ email }: IUserFormValues, i: number) => {
        if (email.toLowerCase() === value.toLowerCase()) {
          if (smallestDuplicateIndex < 0) {
            smallestDuplicateIndex = i;
          }
          count++;
        }
      });
      return count > 1 && smallestDuplicateIndex !== index ? duplicationError : '';
    } catch (e) {
      console.error(e);
    }
  };

  const validateIsEmailExist = () =>
    error ||
    (lastCheckedEmail.current.trim() !== currentEmail.current.trim()
      ? ' ' // blank space is given as error to block submition till the user already exist validation is completed
      : '');

  return (
    <Field
      name={`${name}.email`}
      type='text'
      parse={(value: string) => value.toLowerCase()}
      validate={composeValidators(required, validateEmail, validateIsEmailExist, validateDuplication)}
      render={({ input, meta }: FieldRenderProps<string>) => {
        return (
          <TextInput
            {...input}
            onBlur={(event) => {
              input.onBlur(event);
              validateUser(event);
            }}
            onChange={(event) => {
              currentEmail.current = event.target.value;
              input.onChange(event);
            }}
            showLoader={loading}
            label='Email ID'
            errorLabel={alreadyExistError === meta.error ? '' : 'email ID'}
            disabled={isEdit}
            error={(meta.touched && (meta.error || '').trim()) || undefined}
          />
        );
      }}
    />
  );
};

export default EmailField;
