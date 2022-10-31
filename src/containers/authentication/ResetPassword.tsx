import React from 'react';
import { Field, Form } from 'react-final-form';
import crypto from 'crypto';
import { connect } from 'react-redux';
import { RouteComponentProps, Link } from 'react-router-dom';
import { Dispatch } from 'redux';

import logo from '../../assets/images/app-logo.svg';
import TextInput from '../../components/formFields/TextInput';
import { AppState } from '../../store/rootReducer';
import { composeValidators, validatePassword, isEmpty } from '../../utils/validation';
import { info } from '../../utils/toastCenter';
import styles from './Authentication.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import { getUserName, resetPassword, createPasswordRequest } from '../../store/user/actions';
import { PUBLIC_ROUTES } from '../../constants/route';
import commonPassword from '../../utils/Common_Passwords';
import CustomTooltip from '../../components/tooltip';
import ShowPasswordIcon from '../../assets/images/showPass.svg';
import HidePasswordIcon from '../../assets/images/hidePass.svg';
import TickIcon from '../../assets/images/tick.svg';

interface IDispatchProps {
  createPassword: ({
    email,
    password,
    token,
    successCB
  }: {
    email: string;
    password: string;
    token: string;
    successCB: () => void;
  }) => void;
  getUserName: ({ token, successCB }: { token: string; successCB: () => void }) => void;
  resetPassword: ({
    email,
    password,
    token,
    successCB
  }: {
    email: string;
    password: string;
    token: string;
    successCB: () => void;
  }) => void;
}

interface IStateProps {
  isPasswordSet: boolean;
  email: string;
}

interface IRouteProps extends RouteComponentProps<{ token: string }> {}

type Props = IRouteProps & IDispatchProps & IStateProps;

interface IResetPasswordState {
  isResetPassword: boolean;
  token: string;
  isShowPassword: boolean;
  isShowConfirmPassword: boolean;
}
class ResetPassword extends React.PureComponent<Props, IResetPasswordState> {
  constructor(props: Props) {
    super(props);
    this.state = {
      isResetPassword: false,
      token: '',
      isShowPassword: false,
      isShowConfirmPassword: false
    };
  }

  componentDidMount() {
    const url = this.props.history.location.search;
    const params = new URLSearchParams(url);
    const isResetPassword = Boolean(params.get('reset_password'));
    this.setState({ isResetPassword });
    let canRequest: boolean = true;
    if (isResetPassword) {
      const expiresValue = params.get('expires');
      const expiresTime = Number(expiresValue);
      if (expiresTime < new Date().getTime()) {
        canRequest = false;
        info('', APPCONSTANTS.LINK_EXPIRED);
        this.backToLogin();
      }
    }
    if (canRequest) {
      this.getUsername();
    }
  }

  validatePasswordMatch = (value: string, allValues: any) => {
    if (isEmpty(value)) {
      return APPCONSTANTS.ENTER_CONFIRM_PASSWORD;
    } else if (value !== allValues.password) {
      return APPCONSTANTS.CONFIRM_PASSWORD_SHOULD_MATCH;
    }
    return '';
  };

  backToLogin = () => {
    this.props.history.push({ pathname: PUBLIC_ROUTES.login });
  };

  getUsername = () => {
    const { token } = this.props.match.params;
    this.setState({ token });
    this.props.getUserName({ token, successCB: this.showToast });
  };

  showToast = () => {
    const { isResetPassword } = this.state;
    if (this.props.isPasswordSet && isResetPassword) {
      info('', APPCONSTANTS.LINK_EXPIRED);
      this.backToLogin();
    } else if (this.props.isPasswordSet) {
      info('', APPCONSTANTS.ACCOUNT_ALREADY_ACTIVATED);
      this.backToLogin();
    }
  };

  onSubmitForm = (values: any) => {
    const email = values.email;
    const hmac = crypto.createHmac(APPCONSTANTS.HASH_ALGORITM, process.env.REACT_APP_PASSWORD_HASH_KEY as string);
    hmac.update(values.password);
    const password = hmac.digest('hex');
    const { token, isResetPassword } = this.state;
    if (isResetPassword) {
      this.props.resetPassword({
        email,
        password,
        token,
        successCB: this.backToLogin
      });
    } else {
      this.props.createPassword({
        email,
        password,
        token,
        successCB: this.backToLogin
      });
    }
  };

  checkUsername = (password: string) => {
    const { email } = this.props;
    if (isEmpty(password)) {
      return APPCONSTANTS.ENTER_PASSWORD;
    } else if (email.split('@')[0] === password) {
      return APPCONSTANTS.PASSWORD_SHOULD_NOT_MATCH_ACC_NAME;
    } else if (commonPassword.includes(password)) {
      return APPCONSTANTS.COMMON_PASSWORDS_ARE_NOT_ALLOWED;
    }
  };

  setShowPassword = () => {
    this.setState((prevState) => ({
      isShowPassword: !prevState.isShowPassword
    }));
  };

  toggleShowConfirmPassword = () => {
    this.setState((prevState) => ({ isShowConfirmPassword: !prevState.isShowConfirmPassword }));
  };

  handleShowPasswordText = () => (this.state.isShowPassword ? 'Hide password' : 'Show password');

  handleShowPasswordIcon = () => (this.state.isShowPassword ? HidePasswordIcon : ShowPasswordIcon);

  handleShowTickIcon = (meta: any) => !meta.error && <img className={styles.tickIcon} src={TickIcon} alt='tick-icon' />;

  handleIsError = (input: any, meta: any) => (!!input.value ? meta.dirty && meta.error : meta.initial && meta.error);

  render() {
    const { email } = this.props;
    const { isShowPassword, isShowConfirmPassword } = this.state;
    return (
      <div className={styles.loginPage}>
        <div className={styles.loginFormContainer}>
          <div className={`${styles.brand} text-center`}>
            <img src={logo} alt='Medtronics' />
          </div>
          <div className={`primary-title text-center ${styles.loginTitle}`}>Reset your password</div>
          <Form
            onSubmit={this.onSubmitForm}
            initialValues={{ email }}
            render={({ handleSubmit, form }) => {
              const formState = form.getState();
              return (
                <form onSubmit={handleSubmit}>
                  <div className={styles.togglePassword}>
                    <Field
                      name='password'
                      type={isShowPassword ? 'text' : 'password'}
                      validate={composeValidators(validatePassword, this.checkUsername)}
                      render={({ input, meta }) => (
                        <CustomTooltip title={APPCONSTANTS.PASSWORD_RULE}>
                          <TextInput
                            {...input}
                            label='New Password'
                            placeholder='Enter New Password'
                            error={this.handleIsError(input, meta)}
                            className={styles.passwordBox}
                          />
                          {this.handleShowTickIcon(meta)}
                          <img
                            className={styles.eyeIcon}
                            title={this.handleShowPasswordText()}
                            src={this.handleShowPasswordIcon()}
                            onClick={this.setShowPassword}
                            alt={this.handleShowPasswordText()}
                          />
                        </CustomTooltip>
                      )}
                    />
                  </div>
                  <div className={styles.togglePassword}>
                    <Field
                      name='confirmPassword'
                      type={isShowConfirmPassword ? 'text' : 'password'}
                      validate={this.validatePasswordMatch}
                      render={({ input, meta }) => (
                        <>
                          <TextInput
                            {...input}
                            placeholder='Re-enter New Password'
                            label='Confirm New Password'
                            errorLabel=''
                            error={this.handleIsError(input, meta)}
                            className={styles.passwordBox}
                          />
                          {!meta.error && <img className={styles.tickIcon} src={TickIcon} alt='tick-icon' />}
                          <img
                            className={styles.eyeIcon}
                            title={isShowConfirmPassword ? 'Hide password' : 'Show password'}
                            src={isShowConfirmPassword ? HidePasswordIcon : ShowPasswordIcon}
                            onClick={this.toggleShowConfirmPassword}
                            alt={isShowConfirmPassword ? 'Hide password' : 'Show password'}
                          />
                        </>
                      )}
                    />
                  </div>
                  <button disabled={!formState?.valid} type='submit' className='mt-2 btn primary-btn w-100'>
                    Submit
                  </button>
                </form>
              );
            }}
          />
          <div className={styles.backToLoginFooter} onClick={this.backToLogin}>
            <Link to={PUBLIC_ROUTES.login}>Go to login page</Link>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: AppState): IStateProps => ({
  isPasswordSet: state.user.isPasswordSet,
  email: state.user.email
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  createPassword: ({
    email,
    password,
    token,
    successCB
  }: {
    email: string;
    password: string;
    token: string;
    successCB: () => void;
  }) => dispatch(createPasswordRequest({ email, password }, token, successCB)),
  getUserName: ({ token, successCB }: { token: string; successCB: () => void }) =>
    dispatch(getUserName(token, successCB)),
  resetPassword: ({
    email,
    password,
    token,
    successCB
  }: {
    email: string;
    password: string;
    token: string;
    successCB: () => void;
  }) => dispatch(resetPassword({ email, password, token, successCB }))
});

export default connect(mapStateToProps, mapDispatchToProps)(ResetPassword);
