import React from 'react';
import { Field, Form } from 'react-final-form';
import { Dispatch } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';

import logo from '../../assets/images/app-logo.jpg';
import TextInput from '../../components/formFields/TextInput';
import Checkbox from '../../components/formFields/Checkbox';
import {
  composeValidators,
  required,
  validateEmail
} from '../../utils/validation';
import { loginRequest } from '../../store/user/actions';
import { AppState } from '../../store/rootReducer';
import localStorageServices from '../../global/localStorageServices';
import { decryptData } from '../../utils/commonUtils';
import APPCONSTANTS from '../../constants/appConstants';
import styles from './Authentication.module.scss';
import { PUBLIC_ROUTES } from '../../constants/route';
import { ILoginRequestPayload } from '../../store/user/types';
import toastCenter from '../../utils/toastCenter';
import ERRORS from '../../constants/error';

interface IStateProps {
  loggingIn: boolean;
}

interface IDispatchProps {
  loginRequest: (payload: ILoginRequestPayload) => void;
}

interface ILoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

type Props = IStateProps & IDispatchProps;

/**
 * Component that handles the user login
 */
class Login extends React.Component<Props> {
  private initialFormValues?: ILoginForm;
  public constructor(props: Props) {
    super(props);
    const username = localStorageServices.getItem(APPCONSTANTS.USERNAME);
    const password = localStorageServices.getItem(APPCONSTANTS.PASSWORD);
    if (username && password) {
      this.initialFormValues = {
        email: username,
        password: decryptData(password),
        rememberMe: true
      };
    }
  }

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
            onSubmit={this.onSubmit}
            initialValues={this.initialFormValues}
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
                <div className='d-flex align-items-center justify-content-between mt-1'>
                  <div>
                    <Field
                      name='rememberMe'
                      type='checkbox'
                      render={({ input }) => (
                        <Checkbox label='Remember me' {...input} />
                      )}
                    />
                  </div>
                  <div className={`link-text ${styles.forgotPassword}`}>
                    <Link to={PUBLIC_ROUTES.forgotPassword}>
                      Forgot password?
                    </Link>
                  </div>
                </div>
                <button
                  disabled={!valid || this.props.loggingIn}
                  type='submit'
                  className='mt-2 btn primary-btn w-100'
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

  /**
   * Submit handler for the login form
   * @param { email: string; password: string; } param0
   */
  private onSubmit = ({
    email,
    password,
    rememberMe = false
  }: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => {
    this.props.loginRequest({
      username: email,
      password,
      rememberMe,
      failureCb: (e: Error) => {
        if (e.message === ERRORS.NETWORK_ERROR.message) {
          toastCenter.error(
            APPCONSTANTS.NETWORK_ERROR,
            APPCONSTANTS.CONNECTION_LOST
          );
        } else {
          toastCenter.error(APPCONSTANTS.LOGIN_FAILED, e.message);
        }
      }
    });
  };
}

const mapStateToProps = (state: AppState): IStateProps => ({
  loggingIn: state.user.loggingIn
});

const mapDispatchToProps = (dispatch: Dispatch): IDispatchProps => ({
  loginRequest: (payload: ILoginRequestPayload) =>
    dispatch(loginRequest(payload))
});

export default connect(mapStateToProps, mapDispatchToProps)(Login);
