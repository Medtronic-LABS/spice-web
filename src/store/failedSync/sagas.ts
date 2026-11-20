import { SagaIterator } from 'redux-saga';
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects';

import * as offlineSyncService from '../../services/offlineSyncAPI';
import { IFetchFailedSyncListRequest, IRetryFailedSyncRequest } from './types';
import * as failedSyncActions from './actions';
import { FETCH_FAILED_SYNC_LIST_REQUEST, RETRY_FAILED_SYNC_REQUEST } from './actionTypes';

/**
 * Worker saga: fetches one page of offline_sync rows - the Failed ones via
 * GET /offline-service/offline-sync/failed, or, when `recovered` is set, the ones that only succeeded
 * after a manual retry via GET /offline-service/offline-sync/failed/recovered. Both listings return the
 * same row shape and fill the same slice, because the screen shows one of them at a time.
 */
export function* fetchFailedSyncListSaga({
  payload,
  successCb,
  failureCb
}: IFetchFailedSyncListRequest): SagaIterator {
  try {
    const { recovered, ...params } = payload;
    const fetchList = recovered ? offlineSyncService.fetchRecoveredSyncList : offlineSyncService.fetchFailedSyncList;
    const { data } = yield call(fetchList as any, params);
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
