import * as FAILED_SYNC_TYPES from './actionTypes';
import {
  IFetchFailedSyncListRequest,
  IFetchFailedSyncListRequestPayload,
  IFetchFailedSyncListSuccess,
  IFetchFailedSyncListSuccessPayload,
  IFetchFailedSyncListFailure,
  IClearFailedSyncList,
  IFailedSyncRetryPayload,
  IFailedSyncRetryResult,
  IRetryFailedSyncRequest
} from './types';

export const fetchFailedSyncListRequest = ({
  payload,
  successCb,
  failureCb
}: {
  payload: IFetchFailedSyncListRequestPayload;
  successCb?: (data: IFetchFailedSyncListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchFailedSyncListRequest => ({
  type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
  payload,
  successCb,
  failureCb
});

export const fetchFailedSyncListSuccess = (
  payload: IFetchFailedSyncListSuccessPayload
): IFetchFailedSyncListSuccess => ({
  type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_SUCCESS,
  payload
});

export const fetchFailedSyncListFailure = (error: Error): IFetchFailedSyncListFailure => ({
  type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_FAILURE,
  error
});

export const clearFailedSyncList = (): IClearFailedSyncList => ({
  type: FAILED_SYNC_TYPES.CLEAR_FAILED_SYNC_LIST
});

export const retryFailedSyncRequest = ({
  payload,
  successCb,
  failureCb
}: {
  payload: IFailedSyncRetryPayload;
  successCb?: (results: IFailedSyncRetryResult[]) => void;
  failureCb?: (error: Error) => void;
}): IRetryFailedSyncRequest => ({
  type: FAILED_SYNC_TYPES.RETRY_FAILED_SYNC_REQUEST,
  payload,
  successCb,
  failureCb
});
