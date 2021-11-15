import * as ACCOUNT_TYPES from './actionTypes';
import {
  IFetchAccountsRequest,
  IFetchAccountsSuccess,
  IFetchAccountsFailure,
  IFetchAccountsSuccessPayload,
  ICreateAccountRequestPayload,
  ICreateAccountRequest,
  ICreateAccountSuccess,
  ICreateAccountFailure,
  IAccountAdmin,
  IFetchAccountDetailReq,
  IFetchAccountDetailReqPayload,
  ISearchAccountAdminSuccess,
  IAccount,
  IFetchAccountDetailSuccess,
  IFetchAccountDetailFail,
  IAccountDashboardReq,
  IFetchDashboardAccFail,
  IFetchDashboardAccount,
  IFetchDashboardAccSuccess,
  IFetchDashboardAccSuccessPayload
} from './types';

export const fetchAccountsRequest = ({
  tenantId,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: {
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchAccountsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchAccountsRequest => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNTS_REQUEST,
  tenantId,
  skip,
  limit,
  search,
  successCb,
  failureCb
});

export const fetchAccountsSuccess = (payload: IFetchAccountsSuccessPayload): IFetchAccountsSuccess => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNTS_SUCCESS,
  payload
});

export const fetchAccountsFailure = (error: Error): IFetchAccountsFailure => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNTS_FAILURE,
  error
});

export const searchUserSuccess = (payload: IAccountAdmin[]): ISearchAccountAdminSuccess => ({
  type: ACCOUNT_TYPES.SEACRH_ACCOUNT_USER_SUCCESS,
  payload
});

export const fetchAccountDetailReq = (payload: IFetchAccountDetailReqPayload): IFetchAccountDetailReq => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST,
  payload
});

export const fetchAccountDetailSuccess = (payload: IAccount): IFetchAccountDetailSuccess => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_SUCCESS,
  payload
});

export const fetchAccountDetailFail = (error: Error): IFetchAccountDetailFail => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_FAILURE,
  error
});

export const createAccountRequest = ({
  data,
  successCb,
  failureCb
}: ICreateAccountRequestPayload): ICreateAccountRequest => ({
  type: ACCOUNT_TYPES.CREATE_ACCOUNT_REQUEST,
  data,
  successCb,
  failureCb
});

export const createAccountSuccess = (): ICreateAccountSuccess => ({
  type: ACCOUNT_TYPES.CREATE_ACCOUNT_SUCCESS
});

export const createAccountFailure = (error: Error): ICreateAccountFailure => ({
  type: ACCOUNT_TYPES.CREATE_ACCOUNT_FAILURE,
  error
});

export const fetchAccountsDashboardList = (payload: IAccountDashboardReq): IFetchDashboardAccount => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_REQUEST,
  payload
});

export const fetchDashboardAccSuccess = (payload: IFetchDashboardAccSuccessPayload): IFetchDashboardAccSuccess => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_SUCCESS,
  payload
});

export const fetchDashboardAccFail = (error: Error): IFetchDashboardAccFail => ({
  type: ACCOUNT_TYPES.FETCH_ACCOUNT_DASHBOARD_LIST_FAIL,
  error
});
