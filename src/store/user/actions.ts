import { LOGIN_REQUEST, LOGIN_FAILURE, LOGIN_SUCCESS } from './actionTypes';
import {
  ILoginSuccessPayload,
  ILoginFailurePayload,
  ILoginRequest,
  ILoginSuccess,
  ILoginFailure
} from './types';

export const loginRequest = (
  username: string,
  password: string,
  rememberMe: boolean
): ILoginRequest => ({
  type: LOGIN_REQUEST,
  username,
  password,
  rememberMe
});

export const loginSuccess = (payload: ILoginSuccessPayload): ILoginSuccess => ({
  type: LOGIN_SUCCESS,
  payload
});

export const loginFailure = (payload: ILoginFailurePayload): ILoginFailure => ({
  type: LOGIN_FAILURE,
  payload
});
