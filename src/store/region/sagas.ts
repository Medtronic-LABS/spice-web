import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as regionService from '../../services/regionAPI';
import {
  ICreateRegionRequest,
  IFetchRegionsRequest,
  IFetchRegionDetailReq
} from './types';
import {
  createRegionSuccess,
  fetchRegionsFailure,
  fetchRegionsSuccess,
  fetchRegionDetailFail,
  fetchRegionDetailSuccess,
  searchUserSuccess
} from './actions';
import {
  CREATE_REGION_REQUEST,
  FETCH_REGIONS_REQUEST,
  FETCH_REGION_DETAIL_REQUEST
} from './actionTypes';
import { searchUser } from '../../services/userAPI';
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
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchRegionsFailure(e));
    }
  }
}

function* fetchRegionDetail(action: IFetchRegionDetailReq): SagaIterator {
  const { tenantId, failureCb, searchParams } = action.payload;
  try {
    if (searchParams) {
      const users = yield call(searchUser, {
        tenant_id: tenantId,
        searchParams
      });
      yield put(searchUserSuccess(users.data.data));
    } else {
      const response = yield call(regionService.getRegionDetail, {
        tenant_id: tenantId
      });
      yield put(fetchRegionDetailSuccess(response.data));
    }
  } catch (e: any) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchRegionDetailFail(e));
    }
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
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchRegionsFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(FETCH_REGIONS_REQUEST, fetchRegions)]);
  yield all([takeLatest(CREATE_REGION_REQUEST, createRegion)]);
  yield all([takeLatest(FETCH_REGION_DETAIL_REQUEST, fetchRegionDetail)]);
}

export default regionSaga;
