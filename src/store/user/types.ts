import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAILURE,
  LOGOUT_REQUEST,
  LOGOUT_SUCCESS,
  LOGOUT_FAILURE
} from './actionTypes';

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
}

export type ILoginSuccessPayload = IUser;

export interface ILoginFailurePayload {
  error: string;
}

export interface ILoginRequest {
  type: typeof LOGIN_REQUEST;
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface ILoginSuccess {
  type: typeof LOGIN_SUCCESS;
  payload: ILoginSuccessPayload;
}

export interface ILoginFailure {
  type: typeof LOGIN_FAILURE;
  payload: ILoginFailurePayload;
}

export interface ILogoutRequest {
  type: typeof LOGOUT_REQUEST;
}

export interface ILogoutSuccess {
  type: typeof LOGOUT_SUCCESS;
}

export interface ILogoutFailure {
  type: typeof LOGOUT_FAILURE;
}

export type UserActions =
  | ILoginRequest
  | ILoginSuccess
  | ILoginFailure
  | ILogoutRequest
  | ILogoutSuccess
  | ILogoutFailure;
