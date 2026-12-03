import axios from 'axios';
import { IFetchFailedSyncListRequestPayload, IFailedSyncRetryPayload } from '../store/failedSync/types';

/** Query params both listings take. The `recovered` flag only picks the endpoint, so it is never sent. */
type ISyncListParams = Omit<IFetchFailedSyncListRequestPayload, 'recovered'>;

export const fetchFailedSyncList = (params: ISyncListParams) =>
  axios({
    method: 'GET',
    url: '/offline-service/offline-sync/failed',
    params
  });

/**
 * Rows that only reached Success because an admin retried them by hand. Same filters and paging as the
 * failed listing; no row it returns can be retried.
 */
export const fetchRecoveredSyncList = (params: ISyncListParams) =>
  axios({
    method: 'GET',
    url: '/offline-service/offline-sync/failed/recovered',
    params
  });

export const retryFailedSync = (payload: IFailedSyncRetryPayload) =>
  axios({
    method: 'POST',
    url: '/offline-service/offline-sync/failed/retry',
    data: payload
  });

/**
 * Sync health of one offline app user (SK, PO, FO or CHCP). The server answers 400 for any other user.
 * sinceDays scopes failedUploads to that look-back window (server default 7, max 90) - the same filter
 * Failed Sync's own sinceDays takes; omit it, or pass null, for the default.
 */
export const fetchUserSyncHealth = (userId: number, sinceDays?: number | null) =>
  axios({
    method: 'GET',
    url: `/offline-service/offline-sync/health/users/${userId}`,
    params: sinceDays ? { sinceDays } : {}
  });
