import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest, select } from 'redux-saga/effects';

import * as operatingUnitAPI from '../../services/operatingUnitAPI';
import * as operatinUnitActions from './actions';
import { IFetchOperaingUnitsRequest, IFetchOperatingUnitDetailReq } from './types';
import * as ACTION_TYPES from './actionTypes';
import { AppState } from '../rootReducer';
import { searchUser } from '../../services/userAPI';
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

function* fetchOperatingUnitDetail(action: IFetchOperatingUnitDetailReq): SagaIterator {
  const { tenantId, _id, failureCb, searchParams } = action.payload;
  try {
    if (searchParams) {
      const {
        data: { data: userResponse }
      } = yield call(searchUser, {
        tenant_id: tenantId,
        searchParams
      });
      yield put(operatinUnitActions.searchUserSuccess(userResponse));
    } else {
      const { data } = yield call(operatingUnitAPI.getOperatingUnitDetails, { tenant_id: tenantId, _id });
      yield put(operatinUnitActions.fetchOperatingUnitDetailSuccess(data));
    }
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(operatinUnitActions.fetchOperatingUnitDetailFail(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST, fetchOperatingUnits)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST, fetchOperatingUnitDetail)]);
}

export default regionSaga;
