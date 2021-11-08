import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as accountService from '../../services/accountAPI';
import { IFetchAccountsRequest, ICreateAccountRequest } from './types';
import { fetchAccountsFailure, fetchAccountsSuccess, createAccountSuccess, createAccountFailure } from './actions';
import { FETCH_ACCOUNTS_REQUEST, CREATE_ACCOUNT_REQUEST } from './actionTypes';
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
  Worker Saga: Fired on CREATE_REGION_REQUEST action
*/
function* createAccount({ data, successCb, failureCb }: ICreateAccountRequest): SagaIterator {
  try {
    yield call(accountService.createAccount as any, data);
    successCb?.();
    yield put(createAccountSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createAccountFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* regionSaga() {
  yield all([takeLatest(FETCH_ACCOUNTS_REQUEST, fetchAccounts)]);
  yield all([takeLatest(CREATE_ACCOUNT_REQUEST, createAccount)]);
}

export default regionSaga;
