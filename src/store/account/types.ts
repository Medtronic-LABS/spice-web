import * as ACTION_TYPES from './actionTypes';

interface IAccount {
  name: string;
  _id: string;
  tenant_id: string;
}

export interface IAccountState {
  account?: IAccount;
  loading: boolean;
  accounts: IAccount[];
  total: number;
  error: string | null | Error;
}

export interface IFetchAccountsSuccessPayload {
  accounts: IAccount[];
  total: number;
}

export interface IAccountPayload {
  name: string;
  phone_number: string;
  country_code: string;
  email: string;
  is_restriction: string;
  num_of_users: number;
  workfolws: string[];
  users: Array<{
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    country_code: string;
    phone_number: string;
    gender: string;
    address: string;
    timezone: string;
    country: string;
  }>;
}

export interface IFetchAccountsRequest {
  type: typeof ACTION_TYPES.FETCH_ACCOUNTS_REQUEST;
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchAccountsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchAccountsSuccess {
  type: typeof ACTION_TYPES.FETCH_ACCOUNTS_SUCCESS;
  payload: IFetchAccountsSuccessPayload;
}

export interface IFetchAccountsFailure {
  type: typeof ACTION_TYPES.FETCH_ACCOUNTS_FAILURE;
  error: Error;
}
export interface ICreateAccountRequest {
  type: typeof ACTION_TYPES.CREATE_ACCOUNT_REQUEST;
  data: IAccountPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateAccountRequestPayload {
  data: IAccountPayload;
  successCb: () => void;
  failureCb: (error: Error) => void;
}
export interface ICreateAccountFailurePayload {
  error: string;
}
export interface ICreateAccountSuccess {
  type: typeof ACTION_TYPES.CREATE_ACCOUNT_SUCCESS;
}
export interface ICreateAccountFailure {
  type: typeof ACTION_TYPES.CREATE_ACCOUNT_FAILURE;
  error: Error;
}

export type AccountActions =
  | IFetchAccountsRequest
  | IFetchAccountsSuccess
  | IFetchAccountsFailure
  | ICreateAccountSuccess
  | ICreateAccountRequest
  | ICreateAccountFailure;
