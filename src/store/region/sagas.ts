import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as regionService from '../../services/regionAPI';
import {
  ICreateRegionRequest,
  IFetchRegionsRequest,
  IFetchRegionDetailReq,
  IDeactivateRegionReq,
  IDeleteRegionAdminReq,
  ICreateRegionAdminReq,
  IUpdateRegionAdminReq,
  IUpdateRegionReq,
  IGetRegionTenantIdReq
} from './types';
import {
  createRegionSuccess,
  fetchRegionsFailure,
  fetchRegionsSuccess,
  fetchRegionDetailFail,
  fetchRegionDetailSuccess,
  searchUserSuccess,
  updateRegionDetailSuccess,
  createRegionFailure,
  updateRegionDetailFail,
  updateRegionAdminFail,
  updateRegionAdminSuccess,
  createRegionAdminFail,
  createRegionAdminSuccess,
  deleteRegionAdminSuccess,
  deleteRegionAdminFail,
  deactivateRegionFail,
  deactivateRegionSuccess,
  getRegionTenantIdSuccess,
  getRegionTenantIdFail
} from './actions';
import {
  CREATE_REGION_ADMIN_REQUEST,
  CREATE_REGION_REQUEST,
  DEACTIVATE_REGION_REQUEST,
  DELETE_REGION_ADMIN_REQUEST,
  FETCH_REGIONS_REQUEST,
  FETCH_REGION_DETAIL_REQUEST,
  GET_REGION_TENANT_ID_REQUEST,
  UPDATE_REGION_ADMIN_REQUEST,
  UPDATE_REGION_DETAIL_REQUEST
} from './actionTypes';
import { fetchUser } from '../../services/userAPI';
/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchRegions({ isLoadMore, skip, limit, search, successCb, failureCb }: IFetchRegionsRequest): SagaIterator {
  try {
    const {
      data: { data: regions, totalCount: total }
    } = yield call(regionService.fetchRegions as any, limit, skip, undefined, search);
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
  const { tenantId, _id, failureCb, searchParams } = action.payload;
  try {
    if (searchParams) {
      const users = yield call(fetchUser, {
        tenant_id: tenantId,
        searchParams
      });
      yield put(searchUserSuccess(users.data.data));
    } else {
      const response = yield call(regionService.getRegionDetail, {
        tenant_id: tenantId,
        _id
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
function* createRegion({ data, successCb, failureCb }: ICreateRegionRequest): SagaIterator {
  try {
    yield call(regionService.createRegion as any, data);
    successCb?.();
    yield put(createRegionSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createRegionFailure(e));
    }
  }
}

function* updateRegionDetail({ data, successCb, failureCb }: IUpdateRegionReq) {
  try {
    yield call(regionService.updateRegion, data);
    successCb?.();
    yield put(updateRegionDetailSuccess(data));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateRegionDetailFail(e));
    }
  }
}

function* updateRegionAdminInfo({ data, successCb, failureCb }: IUpdateRegionAdminReq): SagaIterator {
  try {
    yield call(regionService.updateRegionAdmin, data);
    yield put(updateRegionAdminSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateRegionAdminFail(e));
    }
  }
}

function* createRegionAdminInfo({ data, successCb, failureCb }: ICreateRegionAdminReq): SagaIterator {
  try {
    yield call(regionService.createRegionAdmin, data);
    yield put(createRegionAdminSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createRegionAdminFail(e));
    }
  }
}

function* removeRegionAdmin({ data, successCb, failureCb }: IDeleteRegionAdminReq) {
  try {
    yield call(regionService.deleteRegionAdmin, data);
    yield put(deleteRegionAdminSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deleteRegionAdminFail(e));
    }
  }
}

function* deactivateRegion(action: IDeactivateRegionReq): SagaIterator {
  const { data, successCb, failureCb } = action.payload;
  try {
    yield call(regionService.deactivateRegion, { tenant_id: data.tenant_id });
    yield put(deactivateRegionSuccess());
    successCb();
  } catch (e) {
    if (e instanceof Error) {
      failureCb(e);
      yield put(deactivateRegionFail(e));
    }
  }
}

function* getRegionTenantId(action: IGetRegionTenantIdReq): SagaIterator {
  const { countryId, failureCb } = action.payload;
  try {
    const response = yield call(regionService.getRegionTenantId, countryId);
    yield put(getRegionTenantIdSuccess(response.data.tenant_id));
  } catch (e) {
    if (e instanceof Error) {
      failureCb(e);
      yield put(getRegionTenantIdFail(e));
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
  yield all([takeLatest(UPDATE_REGION_DETAIL_REQUEST, updateRegionDetail)]);
  yield all([takeLatest(UPDATE_REGION_ADMIN_REQUEST, updateRegionAdminInfo)]);
  yield all([takeLatest(CREATE_REGION_ADMIN_REQUEST, createRegionAdminInfo)]);
  yield all([takeLatest(DELETE_REGION_ADMIN_REQUEST, removeRegionAdmin)]);
  yield all([takeLatest(DEACTIVATE_REGION_REQUEST, deactivateRegion)]);
  yield all([takeLatest(GET_REGION_TENANT_ID_REQUEST, getRegionTenantId)]);
}

export default regionSaga;
