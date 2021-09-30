import * as USERTYPES from './actionTypes';
import {
  ILoginSuccessPayload,
  ILoginFailurePayload,
  ILoginRequest,
  ILoginSuccess,
  ILoginFailure,
  ILogoutRequest,
  ILogoutSuccess,
  ILogoutFailure,
  IForgotPasswordReq, IForgotPasswordSuccess, IForgotPasswordFailure
} from './types';

export const loginRequest = (
  username: string,
  password: string,
  rememberMe: boolean
): ILoginRequest => ({
  type: USERTYPES.LOGIN_REQUEST,
  username,
  password,
  rememberMe
});

export const loginSuccess = (payload: ILoginSuccessPayload): ILoginSuccess => ({
  type: USERTYPES.LOGIN_SUCCESS,
  payload
});

export const loginFailure = (payload: ILoginFailurePayload): ILoginFailure => ({
  type: USERTYPES.LOGIN_FAILURE,
  payload
});

export const logoutRequest = (): ILogoutRequest => ({
  type: USERTYPES.LOGOUT_REQUEST
});

export const logoutSuccess = (): ILogoutSuccess => ({
  type: USERTYPES.LOGOUT_SUCCESS
});

export const logoutFailure = (): ILogoutFailure => ({
  type: USERTYPES.LOGOUT_FAILURE
});

export const forgotPasswordRequest = (
  { email, successCB }: { email: string, successCB: () => void }
): IForgotPasswordReq => ({
  type: USERTYPES.USER_FORGOT_PASSWORD_REQUEST,
  email,
  successCB
});

export const forgotPasswordSuccess = (): IForgotPasswordSuccess => ({
  type: USERTYPES.USER_FORGOT_PASSWORD_SUCCESS
});

export const forgotPasswordFail = (error: any): IForgotPasswordFailure => ({
  type: USERTYPES.USER_FORGOT_PASSWORD_FAIL,
  error
});
