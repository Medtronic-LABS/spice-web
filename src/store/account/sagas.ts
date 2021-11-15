import { SagaIterator } from 'redux-saga';
import { all, call, put, select, takeLatest } from 'redux-saga/effects';

import * as accountService from '../../services/accountAPI';
import { IFetchAccountsRequest, ICreateAccountRequest, IFetchAccountDetailReq, IFetchDashboardAccount } from './types';
import {
  fetchAccountsFailure,
  fetchAccountsSuccess,
  createAccountSuccess,
  createAccountFailure,
  searchUserSuccess,
  fetchAccountDetailSuccess,
  fetchAccountDetailFail,
  fetchDashboardAccFail,
  fetchDashboardAccSuccess
} from './actions';
import {
  FETCH_ACCOUNTS_REQUEST,
  CREATE_ACCOUNT_REQUEST,
  FETCH_ACCOUNT_DETAIL_REQUEST,
  FETCH_ACCOUNT_DASHBOARD_LIST_REQUEST
} from './actionTypes';
import { searchUser } from '../../services/userAPI';
import { AppState } from '../rootReducer';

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

function* getDashboardAccounts(action: IFetchDashboardAccount): SagaIterator {
  try {
    const { skip, limit, search: searchName, successCb, isLoadMore } = action.payload;
    const tenantId = yield select((state: AppState) => state.user.user.tenantId);
    const {
      data: { data, total }
    }: any = yield call(accountService.fetchDashboardAccounts as any, {
      skip,
      limit,
      tenant_id: tenantId,
      searchName
    });
    successCb?.();
    const payload = { data, total, isLoadMore };
    yield put(fetchDashboardAccSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      action.payload.failureCb?.(e);
      yield put(fetchDashboardAccFail(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
*/
function* regionSaga() {
  yield all([takeLatest(FETCH_ACCOUNTS_REQUEST, fetchAccounts)]);
  yield all([takeLatest(CREATE_ACCOUNT_REQUEST, createAccount)]);
  yield all([takeLatest(FETCH_ACCOUNT_DETAIL_REQUEST, fetchAccountDetail)]);
  yield all([takeLatest(FETCH_ACCOUNT_DASHBOARD_LIST_REQUEST, getDashboardAccounts)]);
}

export default regionSaga;
