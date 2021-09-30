import * as USER_TYPES from './actionTypes';

export interface IUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface IUserState {
  isLoggedIn: boolean;
  loggingIn: boolean;
  loggingOut: boolean;
  user: IUser;
  error: string | null;
  loading: boolean;
  isPasswordSet: boolean;
  email: string;
}

export type ILoginSuccessPayload = IUser;

export interface ILoginFailurePayload {
  error: string;
}

export interface ILoginRequest {
  type: typeof USER_TYPES.LOGIN_REQUEST;
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface ILoginSuccess {
  type: typeof USER_TYPES.LOGIN_SUCCESS;
  payload: ILoginSuccessPayload;
}

export interface ILoginFailure {
  type: typeof USER_TYPES.LOGIN_FAILURE;
  payload: ILoginFailurePayload;
}

export interface ILogoutRequest {
  type: typeof USER_TYPES.LOGOUT_REQUEST;
}

export interface ILogoutSuccess {
  type: typeof USER_TYPES.LOGOUT_SUCCESS;
}

export interface ILogoutFailure {
  type: typeof USER_TYPES.LOGOUT_FAILURE;
}

export interface IForgotPasswordReq {
  type: typeof USER_TYPES.USER_FORGOT_PASSWORD_REQUEST;
  email: string;
  successCB: () => void;
}

export interface IForgotPasswordSuccess {
  type: typeof USER_TYPES.USER_FORGOT_PASSWORD_SUCCESS;
}

export interface IForgotPasswordFailure {
  type: typeof USER_TYPES.USER_FORGOT_PASSWORD_FAIL;
  error: any;
}

export type UserActions =
  | ILoginRequest
  | ILoginSuccess
  | ILoginFailure
  | ILogoutRequest
  | ILogoutSuccess
  | ILogoutFailure
  | IForgotPasswordReq
  | IForgotPasswordSuccess
  | IForgotPasswordFailure;
