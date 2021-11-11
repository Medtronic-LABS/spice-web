import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as accountService from '../../services/accountAPI';
import { IFetchAccountsRequest, ICreateAccountRequest, IFetchAccountDetailReq } from './types';
import {
  fetchAccountsFailure,
  fetchAccountsSuccess,
  createAccountSuccess,
  createAccountFailure,
  searchUserSuccess,
  fetchAccountDetailSuccess,
  fetchAccountDetailFail
} from './actions';
import { FETCH_ACCOUNTS_REQUEST, CREATE_ACCOUNT_REQUEST, FETCH_ACCOUNT_DETAIL_REQUEST } from './actionTypes';
import { searchUser } from '../../services/userAPI';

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
    yield call(accountService.createAccount, data);
    successCb?.();
    yield put(createAccountSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createAccountFailure(e));
    }
  }
}

function* fetchAccountDetail(action: IFetchAccountDetailReq): SagaIterator {
  const { tenantId, _id, failureCb, searchParams } = action.payload;
  try {
    if (searchParams) {
      const users = yield call(searchUser, {
        tenant_id: tenantId,
        searchParams
      });
      yield put(searchUserSuccess(users.data.data));
    } else {
      const response = yield call(accountService.fetchAccountDetails, {
        tenant_id: tenantId,
        _id
      });
      yield put(fetchAccountDetailSuccess(response.data));
    }
  } catch (e: any) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchAccountDetailFail(e));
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
  yield all([takeLatest(FETCH_ACCOUNT_DETAIL_REQUEST, fetchAccountDetail)]);
}

export default regionSaga;
