import * as ACTION_TYPES from './actionTypes';
import {
  ILoginSuccessPayload,
  ILoginFailurePayload,
  ILoginRequest,
  ILoginSuccess,
  ILoginFailure,
  ILogoutRequest,
  ILogoutSuccess,
  ILogoutFailure
} from './types';

export const loginRequest = (
  username: string,
  password: string,
  rememberMe: boolean
): ILoginRequest => ({
  type: ACTION_TYPES.LOGIN_REQUEST,
  username,
  password,
  rememberMe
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
