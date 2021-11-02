import * as ACCOUNT_TYPES from './actionTypes';
import {
  IFetchAccountsRequest,
  IFetchAccountsSuccess,
  IFetchAccountsFailure,
  IFetchAccountsSuccessPayload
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
