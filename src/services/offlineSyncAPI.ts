import axios from 'axios';
import { IFetchFailedSyncListRequestPayload, IFailedSyncRetryPayload } from '../store/failedSync/types';

export const fetchFailedSyncList = (params: IFetchFailedSyncListRequestPayload) =>
  axios({
    method: 'GET',
    url: '/offline-service/offline-sync/failed',
    params
  });

export const retryFailedSync = (payload: IFailedSyncRetryPayload) =>
  axios({
    method: 'POST',
    url: '/offline-service/offline-sync/failed/retry',
    data: payload
  });
