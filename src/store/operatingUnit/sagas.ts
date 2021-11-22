import { SagaIterator } from 'redux-saga';
import { all, call, delay, put, takeLatest, select } from 'redux-saga/effects';

import * as operatingUnitAPI from '../../services/operatingUnitAPI';
import * as operatinUnitActions from './actions';
import {
  IFetchOUDashboardListRequest,
  IFetchOperatingUnitDetailReq,
  IFetchOperatingUnitListRequest,
  ICreateOperatingUnitRequest
} from './types';
import * as ACTION_TYPES from './actionTypes';
import { AppState } from '../rootReducer';
import { searchUser } from '../../services/userAPI';
/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchOperatingUnitDashboardList({
  isLoadMore,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: IFetchOUDashboardListRequest): SagaIterator {
  try {
    const tenantId = yield select((state: AppState) => state.user.user.tenantId);
    const {
      data: { data: operatingUnitDashboardList, total }
    } = yield call(operatingUnitAPI.fetchOperatingUnitDashboardList as any, tenantId, limit, skip, undefined, search);
    const payload = { operatingUnitDashboardList, total, isLoadMore };
    successCb?.(payload);
    yield put(operatinUnitActions.fetchOUDashboardListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(operatinUnitActions.fetchOUDashboardListFailure(e));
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

function* fetchOperatingUnitList({
  tenantId,
  skip,
  limit,
  search,
  failureCb
}: IFetchOperatingUnitListRequest): SagaIterator {
  try {
    const {
      data: { data: operatingUnitList, total }
    } = yield call(operatingUnitAPI.fetchOperatingUnitList, tenantId, limit, skip, search);
    const payload = { operatingUnitList, total };
    yield put(operatinUnitActions.fetchOperatingUnitListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(operatinUnitActions.fetchOperatingUnitListFailure(e));
    }
  }
}

function* createOperatingUnit(action: ICreateOperatingUnitRequest) {
  try {
    yield call(operatingUnitAPI.createOperatingUnit, action.payload);
    yield delay(Number(process.env.REACT_APP_ORG_SUCCESS_DELAY_TIME) || 0);
    action.successCb?.();
    yield put(operatinUnitActions.createOperatingUnitSuccess());
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.createOperatingUnitFailure());
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_REQUEST, fetchOperatingUnitDashboardList)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST, fetchOperatingUnitDetail)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST, fetchOperatingUnitList)]);
  yield all([takeLatest(ACTION_TYPES.CREATE_OPERATING_UNIT_REQUEST, createOperatingUnit)]);
}

export default regionSaga;
