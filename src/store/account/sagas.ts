import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as accountService from '../../services/accountAPI';
import { IFetchAccountsRequest } from './types';
import { fetchAccountsFailure, fetchAccountsSuccess } from './actions';
import { FETCH_ACCOUNTS_REQUEST } from './actionTypes';
// import { searchUser } from '../../services/userAPI';
/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchAccounts({ tenantId, skip, limit, search, successCb, failureCb }: IFetchAccountsRequest): SagaIterator {
  try {
    const {
      data: { data: accounts, total }
    } = yield call(accountService.fetchAccounts as any, tenantId, skip, limit, undefined, search);
    const payload = { accounts, total };
    successCb?.(payload);
    yield put(fetchAccountsSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchAccountsFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(FETCH_ACCOUNTS_REQUEST, fetchAccounts)]);
}

export default regionSaga;
