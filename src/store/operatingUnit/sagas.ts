import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest, select } from 'redux-saga/effects';

import * as operatingUnitAPI from '../../services/operatingUnitAPI';
import * as operatinUnitActions from './actions';
import { IFetchOperaingUnitsRequest } from './types';
import * as ACTION_TYPES from './actionTypes';
import { AppState } from '../rootReducer';
/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchOperatingUnits({
  isLoadMore,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: IFetchOperaingUnitsRequest): SagaIterator {
  try {
    const tenantId = yield select((state: AppState) => state.user.user.tenantId);
    const {
      data: { data: operatingUnitDashboardList, total }
    } = yield call(operatingUnitAPI.fetchOperatingUnitList as any, tenantId, limit, skip, undefined, search);
    const payload = { operatingUnitDashboardList, total, isLoadMore };
    successCb?.(payload);
    yield put(operatinUnitActions.fetchOperatingUnitsSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(operatinUnitActions.fetchOperatingUnitsFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST, fetchOperatingUnits)]);
}

export default regionSaga;
