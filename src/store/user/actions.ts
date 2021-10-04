import * as ACTION_TYPES from './actionTypes';
import {
  ILoginSuccessPayload,
  ILoginFailurePayload,
  ILoginRequest,
  ILoginSuccess,
  ILoginFailure,
  ILogoutRequest,
  ILogoutSuccess,
  ILogoutFailure,
  IForgotPasswordReq,
  IForgotPasswordSuccess,
  IForgotPasswordFailure,
  IResetPasswordReq,
  IResetPasswordSuccess,
  IResetPasswordFail,
  ICreatePasswordReq,
  ICreatePasswordSuccess,
  ICreatePasswordFail,
  IGetUserNameReq,
  IGetUserNameSuccess,
  IGetUserNameFail,
  ILoginRequestPayload
} from './types';

export const loginRequest = ({
  username,
  password,
  rememberMe,
  successCb,
  failureCb
}: ILoginRequestPayload): ILoginRequest => ({
  type: ACTION_TYPES.LOGIN_REQUEST,
  username,
  password,
  rememberMe,
  successCb,
  failureCb
});

export const loginSuccess = (payload: ILoginSuccessPayload): ILoginSuccess => ({
  type: ACTION_TYPES.LOGIN_SUCCESS,
  payload
});

export const loginFailure = (payload: ILoginFailurePayload): ILoginFailure => ({
  type: ACTION_TYPES.LOGIN_FAILURE,
  payload
});

export const logoutRequest = (): ILogoutRequest => ({
  type: ACTION_TYPES.LOGOUT_REQUEST
});

export const logoutSuccess = (): ILogoutSuccess => ({
  type: ACTION_TYPES.LOGOUT_SUCCESS
});

export const logoutFailure = (): ILogoutFailure => ({
  type: ACTION_TYPES.LOGOUT_FAILURE
});

export const forgotPasswordRequest = ({
  email,
  successCB
}: {
  email: string;
  successCB: () => void;
}): IForgotPasswordReq => ({
  type: ACTION_TYPES.USER_FORGOT_PASSWORD_REQUEST,
  email,
  successCB
});

export const forgotPasswordSuccess = (): IForgotPasswordSuccess => ({
  type: ACTION_TYPES.USER_FORGOT_PASSWORD_SUCCESS
});

export const forgotPasswordFail = (error: any): IForgotPasswordFailure => ({
  type: ACTION_TYPES.USER_FORGOT_PASSWORD_FAIL,
  error
});

export const resetPassword = (data: {
  email: string;
  password: string;
  token: string;
  successCB: () => void;
}): IResetPasswordReq => ({
  type: ACTION_TYPES.RESET_PASSWORD_REQUEST,
  data
});

export const resetPasswordSuccess = (): IResetPasswordSuccess => ({
  type: ACTION_TYPES.RESET_PASSWORD_SUCCESS
});

export const resetPasswordFail = (error: any): IResetPasswordFail => ({
  type: ACTION_TYPES.RESET_PASSWORD_FAIL,
  error
});

export const getUserName = (
  token: string,
  successCB: () => void
): IGetUserNameReq => ({
  type: ACTION_TYPES.GET_USERNAME_FOR_PASSWORD_RESET,
  token,
  successCB
});

export const getUserNameSuccess = (response: {
  email: string;
  username: string;
  is_password_set: boolean;
}): IGetUserNameSuccess => ({
  type: ACTION_TYPES.GET_USERNAME_FOR_PASSWORD_RESET_SUCCESS,
  response
});

export const getUserNameFail = (error: any): IGetUserNameFail => ({
  type: ACTION_TYPES.GET_USERNAME_FOR_PASSWORD_RESET_FAIL,
  error
});

export const createPasswordRequest = (
  data: { email: string; password: string },
  id: string,
  successCB: () => void
): ICreatePasswordReq => ({
  type: ACTION_TYPES.CREATE_PASSWORD_REQUEST,
  data,
  id,
  successCB
});

export const createPasswordSuccess = (): ICreatePasswordSuccess => ({
  type: ACTION_TYPES.CREATE_PASSWORD_SUCCESS
});

export const createpasswordFail = (
  error: ILoginFailurePayload
): ICreatePasswordFail => ({
  type: ACTION_TYPES.CREATE_PASSWORD_FAIL,
  error
});
