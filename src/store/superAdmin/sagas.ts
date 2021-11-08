import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as superAdminService from '../../services/superAdminAPI';
import { IFetchSuperAdminsRequest } from './types';
import { fetchSuperAdminsFailure, fetchSuperAdminsSuccess } from './actions';
import { FETCH_SUPERADMINS_REQUEST } from './actionTypes';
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

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* superAdminSaga() {
  yield all([takeLatest(FETCH_SUPERADMINS_REQUEST, fetchSuperAdmins)]);
}

export default superAdminSaga;
