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

export type AccountActions = IFetchAccountsRequest | IFetchAccountsSuccess | IFetchAccountsFailure;
