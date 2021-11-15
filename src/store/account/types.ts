import * as ACTION_TYPES from './actionTypes';
import { ITimezone } from '../user/types';

export interface IAccount {
  _id: string;
  users: IAccountAdmin[];
  name: string;
  country_code: string;
  is_users_restricted: boolean;
  max_no_of_users: string;
  email: string;
  phone_number: string;
  tenant_id: string;
}
export interface IAccountDetail {
  _id: string;
  users: IAccountAdmin[];
  name: string;
  country_code: string;
  is_users_restricted: boolean;
  max_no_of_users: string;
  email: string;
  phone_number: string;
  tenant_id: string;
}
export interface IAccountState {
  account: IAccount;
  loading: boolean;
  accounts: IAccount[];
  total: number;
  error: string | null | Error;
  dashboardList: IDashboardAccounts[];
  loadingMore: boolean;
}

export interface IFetchAccountsSuccessPayload {
  accounts: IAccount[];
  total: number;
}
export interface IFetchAccountDetailSuccess {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DETAIL_SUCCESS;
  payload: IAccount;
}

export interface IFetchAccountDetailFail {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DETAIL_FAILURE;
  error: Error;
}

export interface IAccountPayload {
  name: string;
  phone_number: string;
  country_code: string;
  email: string;
  is_users_restricted: boolean;
  max_no_of_users: number;
  parent_organization_id: string;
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
export interface ICreateAccountSuccess {
  type: typeof ACTION_TYPES.CREATE_ACCOUNT_SUCCESS;
}
export interface ICreateAccountFailure {
  type: typeof ACTION_TYPES.CREATE_ACCOUNT_FAILURE;
  error: Error;
}
export interface IAccountAdmin {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: number;
  address: string;
  username: string;
  gender: string;
  country_code: string;
  timezone: ITimezone | string;
  country?: string;
}
export interface IFetchAccountDetailReqPayload {
  tenantId: string;
  _id: string;
  searchParams?: string;
  failureCb: (error: Error) => void;
}
export interface IFetchAccountDetailReq {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST;
  payload: IFetchAccountDetailReqPayload;
}
export interface ISearchAccountAdminSuccess {
  type: typeof ACTION_TYPES.SEACRH_ACCOUNT_USER_SUCCESS;
  payload: IAccountAdmin[];
}

export interface IAccountDashboardReq {
  skip: number;
  limit: number | null;
  search?: string;
  isLoadMore?: boolean;
  tenantId?: string;
  successCb?: () => void;
  failureCb: (e: Error) => void;
}

export interface IFetchDashboardAccount {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_REQUEST;
  payload: IAccountDashboardReq;
}

export interface IDashboardAccounts {
  _id: string;
  name: string;
  ou_count: number;
  site_count: number;
  form_data_id: string;
}

export interface IFetchDashboardAccSuccessPayload {
  data: IDashboardAccounts[];
  total: number;
  isLoadMore?: boolean;
}

export interface IFetchDashboardAccSuccess {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_SUCCESS;
  payload: IFetchDashboardAccSuccessPayload;
}

export interface IFetchDashboardAccFail {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_FAIL;
  error: Error;
}

export type AccountActions =
  | IFetchAccountsRequest
  | IFetchAccountsSuccess
  | IFetchAccountsFailure
  | ICreateAccountSuccess
  | ICreateAccountRequest
  | ICreateAccountFailure
  | IFetchAccountDetailReq
  | ISearchAccountAdminSuccess
  | IFetchAccountDetailSuccess
  | IFetchAccountDetailFail
  | IFetchDashboardAccount
  | IFetchDashboardAccSuccess
  | IFetchDashboardAccFail;
