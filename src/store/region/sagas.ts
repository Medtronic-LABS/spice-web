import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as regionService from '../../services/regionAPI';
import { ICreateRegionRequest, IFetchRegionsRequest } from './types';
import {
  createRegionSuccess,
  fetchRegionsFailure,
  fetchRegionsSuccess
} from './actions';
import { CREATE_REGION_REQUEST, FETCH_REGIONS_REQUEST } from './actionTypes';

/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchRegions({
  isLoadMore,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: IFetchRegionsRequest): SagaIterator {
  try {
    const {
      data: { data: regions, totalCount: total }
    } = yield call(
      regionService.fetchRegions as any,
      limit,
      skip,
      undefined,
      search
    );
    const payload = { regions, total, isLoadMore };
    successCb?.(payload);
    yield put(fetchRegionsSuccess(payload));
  } catch (e) {
    failureCb?.(e);
    yield put(fetchRegionsFailure(e));
  }
}

/*
  Worker Saga: Fired on CREATE_REGION_REQUEST action
*/
function* createRegion({
  data,
  successCb,
  failureCb
}: ICreateRegionRequest): SagaIterator {
  try {
    yield call(regionService.createRegion as any, data);
    successCb?.();
    yield put(createRegionSuccess());
  } catch (e) {
    failureCb?.(e);
    yield put(fetchRegionsFailure(e));
  }
}

/*
  Starts worker saga on latest dispatched `FETCH_TODO_REQUEST` action.
  Allows concurrent increments.
*/
function* userSaga() {
  yield all([takeLatest(FETCH_REGIONS_REQUEST, fetchRegions)]);
  yield all([takeLatest(CREATE_REGION_REQUEST, createRegion)]);
}

export default userSaga;
