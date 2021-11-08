import * as ACCOUNT_TYPES from './actionTypes';
import {
  IFetchAccountsRequest,
  IFetchAccountsSuccess,
  IFetchAccountsFailure,
  IFetchAccountsSuccessPayload,
  ICreateAccountRequestPayload,
  ICreateAccountRequest,
  ICreateAccountSuccess,
  ICreateAccountFailure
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
