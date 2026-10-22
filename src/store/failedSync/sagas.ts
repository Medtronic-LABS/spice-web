import { SagaIterator } from 'redux-saga';
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects';

import * as offlineSyncService from '../../services/offlineSyncAPI';
import { IFetchFailedSyncListRequest, IRetryFailedSyncRequest } from './types';
import * as failedSyncActions from './actions';
import { FETCH_FAILED_SYNC_LIST_REQUEST, RETRY_FAILED_SYNC_REQUEST } from './actionTypes';

/**
 * Worker saga: fetches one page of Failed offline_sync rows via GET /offline-service/offline-sync/failed
 */
export function* fetchFailedSyncListSaga({
  payload,
  successCb,
  failureCb
}: IFetchFailedSyncListRequest): SagaIterator {
  try {
    const { data } = yield call(offlineSyncService.fetchFailedSyncList as any, payload);
    const failedSyncList = data?.data ?? [];
    const totalCount = data?.totalCount ?? 0;
    const successPayload = { failedSyncList, totalCount };
    successCb?.(successPayload);
    yield put(failedSyncActions.fetchFailedSyncListSuccess(successPayload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(failedSyncActions.fetchFailedSyncListFailure(e));
    }
  }
}

/**
 * Worker saga: re-queues one Failed offline_sync row via POST /offline-service/offline-sync/failed/retry
 */
export function* retryFailedSyncSaga({ payload, successCb, failureCb }: IRetryFailedSyncRequest): SagaIterator {
  try {
    const { data } = yield call(offlineSyncService.retryFailedSync as any, payload);
    successCb?.(data ?? []);
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
  }
}

function* failedSyncSaga(): SagaIterator {
  yield takeLatest(FETCH_FAILED_SYNC_LIST_REQUEST, fetchFailedSyncListSaga);
  yield takeEvery(RETRY_FAILED_SYNC_REQUEST, retryFailedSyncSaga);
}

export default failedSyncSaga;
