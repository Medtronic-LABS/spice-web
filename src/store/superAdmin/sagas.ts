import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as superAdminService from '../../services/superAdminAPI';
import { IFetchSuperAdminsRequest, ICreateSuperAdminReq, IDeleteSuperAdminReq } from './types';
import {
  fetchSuperAdminsFailure,
  fetchSuperAdminsSuccess,
  createSuperAdminFail,
  createSuperAdminSuccess,
  deleteSuperAdminSuccess,
  deleteSuperAdminFail
} from './actions';
import { FETCH_SUPERADMINS_REQUEST, CREATE_SUPER_ADMIN_REQUEST, DELETE_SUPER_ADMIN_REQUEST } from './actionTypes';
/*
  Worker Saga: Fired on FETCH_SUPERADMINS_REQUEST action
*/
function* fetchSuperAdmins({ skip, limit, search, successCb, failureCb }: IFetchSuperAdminsRequest): SagaIterator {
  try {
    const {
      data: { data: superAdmins, totalCount: total }
    } = yield call(superAdminService.fetchSuperAdmins as any, limit, skip, search);
    const payload = { superAdmins, total };
    successCb?.(payload);
    yield put(fetchSuperAdminsSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSuperAdminsFailure(e));
    }
  }
}

function* createSuperAdminInfo({ data, successCb, failureCb }: ICreateSuperAdminReq): SagaIterator {
  try {
    yield call(superAdminService.createSuperAdmin, data);
    successCb?.();
    yield put(createSuperAdminSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createSuperAdminFail(e));
    }
  }
}

function* deleteSuperAdmin({ data, successCb, failureCb }: IDeleteSuperAdminReq) {
  try {
    yield call(superAdminService.deleteSuperAdmin, data, data._id);
    yield put(deleteSuperAdminSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deleteSuperAdminFail(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* superAdminSaga() {
  yield all([takeLatest(FETCH_SUPERADMINS_REQUEST, fetchSuperAdmins)]);
  yield all([takeLatest(CREATE_SUPER_ADMIN_REQUEST, createSuperAdminInfo)]);
  yield all([takeLatest(DELETE_SUPER_ADMIN_REQUEST, deleteSuperAdmin)]);
}

export default superAdminSaga;
