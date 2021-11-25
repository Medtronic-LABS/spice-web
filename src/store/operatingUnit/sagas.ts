import { SagaIterator } from 'redux-saga';
import { all, call, delay, put, takeLatest, select } from 'redux-saga/effects';

import * as operatingUnitAPI from '../../services/operatingUnitAPI';
import * as operatinUnitActions from './actions';
import {
  IFetchOUDashboardListRequest,
  IFetchOperatingUnitDetailReq,
  IFetchOperatingUnitListRequest,
  ICreateOperatingUnitRequest,
  IUpdateOperatingUnitRequest,
  IUpdateOperatingUnitAdminRequest,
  IOperatingUnitAdmin,
  IDeleteOperatingUnitAdminRequest,
  IFetchOperatingUnitByIdRequest,
  IFetchOperatingUnitAdminsRequest
} from './types';
import * as ACTION_TYPES from './actionTypes';
import { AppState } from '../rootReducer';
import { fetchUser } from '../../services/userAPI';
import { fetchOperatingUnitAdminsFailure, fetchOperatingUnitAdminsSuccess } from './actions';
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
      } = yield call(fetchUser, {
        tenant_id: tenantId,
        searchParams
      });
      yield put(operatinUnitActions.searchUserSuccess(userResponse));
    } else {
      const {
        data: { users: operatingUnitAdmins, ...operatingUnitDetail }
      } = yield call(operatingUnitAPI.getOperatingUnitDetails, { tenant_id: tenantId, _id });
      yield put(
        operatinUnitActions.fetchOperatingUnitDetailSuccess({
          operatingUnitDetail: {
            ...operatingUnitDetail,
            county: {
              _id: operatingUnitDetail.county?._id || operatingUnitDetail.county,
              name: operatingUnitDetail.county?.name
            },
            accounts: {
              _id: operatingUnitDetail.accounts?._id || operatingUnitDetail.accounts,
              name: operatingUnitDetail.accounts?.name
            }
          },
          operatingUnitAdmins
        })
      );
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

function* updateOperatingUnit(action: IUpdateOperatingUnitRequest) {
  try {
    const { payload } = action;
    yield call(operatingUnitAPI.updateOperatingUnit, payload);
    action.successCb?.();
    let newOuDetail;
    if (action.isSuccessPayloadNeeded) {
      newOuDetail = {
        name: payload.name,
        email: payload.email,
        address: payload.address,
        manager_name: payload.manager_name,
        manager_phone_number: payload.manager_phone_number
      };
    }
    yield put(operatinUnitActions.updateOperatingUnitSuccess(newOuDetail));
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.updateOperatingUnitFailure());
  }
}

function* updateOperatingUnitAdmin(action: IUpdateOperatingUnitAdminRequest) {
  try {
    yield call(operatingUnitAPI.updateOperatingUnitAdmin, {
      ...action.payload,
      timezone: action.payload.timezone?._id
    });
    action.successCb?.();
    const ouAdmins: IOperatingUnitAdmin[] = yield select((state: AppState) => state.operatingUnit.admins);
    yield put(
      operatinUnitActions.updateOperatingUnitAdminSuccess(
        ouAdmins.map((ouAdmin) =>
          ouAdmin._id === action.payload._id
            ? {
                ...ouAdmin,
                ...action.payload
              }
            : ouAdmin
        )
      )
    );
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.updateOperatingUnitAdminFailure());
  }
}

function* createOperatingUnitAdmin(action: IUpdateOperatingUnitAdminRequest) {
  try {
    yield call(operatingUnitAPI.createOperatingUnitAdmin, {
      ...action.payload,
      timezone: action.payload.timezone?._id
    });
    action.successCb?.();
    yield put(operatinUnitActions.createOperatingUnitAdminSuccess());
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.createOperatingUnitAdminFailure());
  }
}

function* deleteOperatingUnitAdmin(action: IDeleteOperatingUnitAdminRequest) {
  try {
    yield call(operatingUnitAPI.deleteOperatingUnitAdmin, action.payload);
    action.successCb?.();
    yield put(operatinUnitActions.deleteOperatingUnitAdminSuccess());
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.deleteOperatingUnitAdminFailure());
  }
}

function* fetchOperatingUnitById(action: IFetchOperatingUnitByIdRequest) {
  try {
    const { data } = yield call(operatingUnitAPI.fetchOperatingUnitById, action.payload);
    action.successCb?.({ ...data, county: { _id: data.county?._id || data.county } });
    yield put(operatinUnitActions.fetchOperatingUnitByIdSuccess());
  } catch (e) {
    if (e instanceof Error) {
      action.failureCb?.(e);
    }
    yield put(operatinUnitActions.fetchOperatingUnitByIdFailure());
  }
}

function* fetchOperatingUnitAdminList({
  payload,
  successCb,
  failureCb
}: IFetchOperatingUnitAdminsRequest): SagaIterator {
  try {
    const {
      data: { data: operatingUnitAdmins, total }
    } = yield call(operatingUnitAPI.fetchOperatingUnitAdmins as any, payload);
    const successPayload = { operatingUnitAdmins, total };
    successCb?.(successPayload);
    yield put(fetchOperatingUnitAdminsSuccess(successPayload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchOperatingUnitAdminsFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* operatingUnitSaga() {
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_REQUEST, fetchOperatingUnitDashboardList)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST, fetchOperatingUnitDetail)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST, fetchOperatingUnitList)]);
  yield all([takeLatest(ACTION_TYPES.CREATE_OPERATING_UNIT_REQUEST, createOperatingUnit)]);
  yield all([takeLatest(ACTION_TYPES.UPDATE_OPERATING_UNIT_REQUEST, updateOperatingUnit)]);
  yield all([takeLatest(ACTION_TYPES.UPDATE_OPERATING_UNIT_ADMIN_REQUEST, updateOperatingUnitAdmin)]);
  yield all([takeLatest(ACTION_TYPES.CREATE_OPERATING_UNIT_ADMIN_REQUEST, createOperatingUnitAdmin)]);
  yield all([takeLatest(ACTION_TYPES.DELETE_OPERATING_UNIT_ADMIN_REQUEST, deleteOperatingUnitAdmin)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_BY_ID_REQUEST, fetchOperatingUnitById)]);
  yield all([takeLatest(ACTION_TYPES.FETCH_OPERATING_UNIT_ADMIN_LIST_REQUEST, fetchOperatingUnitAdminList)]);
}

export default operatingUnitSaga;
