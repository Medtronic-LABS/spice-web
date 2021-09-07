import React from 'react';
import { Field, Form } from 'react-final-form';

import logo from '../../assets/images/logo.png';
import TextInput from '../../components/formFields/TextInput';
import Checkbox from '../../components/formFields/Checkbox';
import {
  composeValidators,
  required,
  validateEmail
} from '../../utils/validation';
import styles from './Authentication.module.scss';

export default class Login extends React.Component {
  public render() {
    return (
      <div className={styles.loginPage}>
        <div className={styles.loginFormContainer}>
          <div className={`${styles.brand} text-center`}>
            <img src={logo} alt='Medtronic' />
          </div>
          <div className='primary-title text-center'>
            <b>Welcome</b>
          </div>
          <div className={`primary-title text-center ${styles.loginTitle}`}>
            Login to your account
          </div>
          <Form
            // tslint:disable-next-line: no-empty
            onSubmit={() => {}}
            render={({ handleSubmit, valid }) => (
              <form onSubmit={handleSubmit}>
                <Field
                  name='email'
                  type='text'
                  validate={composeValidators(required, validateEmail)}
                  render={({ input, meta }) => (
                    <TextInput
                      {...input}
                      label='Email'
                      errorLabel='email'
                      error={(meta.touched && meta.error) || undefined}
                    />
                  )}
                />
                <Field
                  name='password'
                  type='password'
                  validate={required}
                  render={({ input, meta }) => (
                    <TextInput
                      {...input}
                      label='Password'
                      errorLabel='password'
                      error={(meta.touched && meta.error) || undefined}
                    />
                  )}
                />
                <div className='d-flex align-items-center justify-content-between mt-1 mb-4'>
                  <div>
                    <Checkbox label='Remember me' />
                  </div>
                  <div className={`link-text ${styles.forgotPassword}`}>
                    Forgot password?
                  </div>
                </div>
                <button
                  disabled={!valid}
                  type='submit'
                  className='mt-2 btn primary-btn'
                >
                  Login
                </button>
              </form>
            )}
          />
        </div>
      </div>
    );
  }
}
