import * as ACTION_TYPES from './actionTypes';

/**
 * One Failed offline_sync row, as returned by GET /offline-sync/failed. Mirrors the backend's
 * FailedSyncDTO - request_data is never included.
 */
export interface IFailedSync {
  id: number;
  type: string;
  status: string;
  retryAttempts: number;
  manualRetryCount: number;
  txnId: string | null;
  requestId: string;
  appVersion: string | null;
  deviceId: string | null;
  createdBy: number | null;
  createdByUsername: string | null;
  createdByRoles: string[];
  errorMessage: string | null;
  category: string;
  retryable: boolean;
  parentId: number | null;
  updatedAt: string;
}

export interface IFetchFailedSyncListRequestPayload {
  sinceDays?: number | null;
  type?: string | null;
  category?: string | null;
  skip?: number | null;
  limit?: number | null;
}

export interface IFetchFailedSyncListSuccessPayload {
  failedSyncList: IFailedSync[];
  totalCount: number;
}

export interface IFailedSyncState {
  failedSyncList: IFailedSync[];
  totalCount: number;
  loading: boolean;
  error: string | null | Error;
}

export interface IFetchFailedSyncListRequest {
  type: typeof ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST;
  payload: IFetchFailedSyncListRequestPayload;
  successCb?: (data: IFetchFailedSyncListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchFailedSyncListSuccess {
  type: typeof ACTION_TYPES.FETCH_FAILED_SYNC_LIST_SUCCESS;
  payload: IFetchFailedSyncListSuccessPayload;
}

export interface IFetchFailedSyncListFailure {
  type: typeof ACTION_TYPES.FETCH_FAILED_SYNC_LIST_FAILURE;
  error: Error;
}

export interface IClearFailedSyncList {
  type: typeof ACTION_TYPES.CLEAR_FAILED_SYNC_LIST;
}

/**
 * Body of POST /offline-sync/failed/retry. Mirrors the backend's FailedSyncRetryRequest.
 *
 * Two shapes are sent: a single row from the list action (ids, plus force for a DETERMINISTIC row), or a
 * bulk retry with no ids, where the server picks the retryable rows itself and includeBlank/includeStuck
 * widen that selection. The two are exclusive - when ids are sent the server ignores the other fields.
 */
export interface IFailedSyncRetryPayload {
  ids?: number[];
  force?: boolean;
  includeBlank?: boolean;
  includeStuck?: boolean;
  sinceDays?: number | null;
  /** Row cap for one call. Sent with an id list so the server's own default cannot truncate it. */
  max?: number;
}

/**
 * One row's outcome from POST /offline-sync/failed/retry. Mirrors the backend's FailedSyncRetryResult.
 */
export interface IFailedSyncRetryResult {
  id: number;
  outcome: string;
  detail: string | null;
}

export interface IRetryFailedSyncRequest {
  type: typeof ACTION_TYPES.RETRY_FAILED_SYNC_REQUEST;
  payload: IFailedSyncRetryPayload;
  successCb?: (results: IFailedSyncRetryResult[]) => void;
  failureCb?: (error: Error) => void;
}

export type FailedSyncActions =
  | IFetchFailedSyncListRequest
  | IFetchFailedSyncListSuccess
  | IFetchFailedSyncListFailure
  | IClearFailedSyncList
  | IRetryFailedSyncRequest;
