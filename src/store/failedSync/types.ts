import * as ACTION_TYPES from './actionTypes';

/**
 * One offline_sync row, as returned by GET /offline-sync/failed and GET /offline-sync/failed/recovered.
 * Mirrors the backend's FailedSyncDTO - request_data is never included.
 *
 * On the recovered listing `status` is Success, `retryable` is always false, and `errorMessage` is the
 * last error the row recorded before it succeeded.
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
  /**
   * Set on the recovered listing: the id of the user who triggered the manual retry, and that user's
   * username. Both are null on the failed listing.
   */
  updatedBy: number | null;
  updatedByUsername: string | null;
}

export interface IFetchFailedSyncListRequestPayload {
  sinceDays?: number | null;
  type?: string | null;
  category?: string | null;
  /** Only rows this user uploaded; the Sync health page links here. */
  spiceUserId?: number | null;
  skip?: number | null;
  limit?: number | null;
  /**
   * Reads the recovered listing (succeeded after a manual retry) instead of the failed one. The two take
   * the same filters, so only the endpoint differs - the saga strips this before sending the query.
   */
  recovered?: boolean;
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
  /**
   * When no ids are sent, scopes the server's own pick to this user's rows - the same spiceUserId the list
   * was filtered to. Has no effect when ids are sent; those are always retried regardless of this value.
   */
  spiceUserId?: number | null;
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
