import { SagaIterator } from 'redux-saga';
import { all, call, delay, put, takeLatest } from 'redux-saga/effects';
import { fetchOperatingUnitList } from '../../services/operatingUnitAPI';

import * as siteListService from '../../services/siteAPI';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ICreateSiteRequest,
  IFetchSiteSummaryRequest,
  IFetchSiteSummaryUsersRequest
} from '../site/types';
import {
  fetchSiteListSuccess,
  fetchSiteListFailure,
  fetchSiteAccountDropdownSuccess,
  fetchSiteAccountDropdownFailure,
  fetchSiteOperatingUnitDropdownSuccess,
  fetchSiteOperatingUnitDropdownFailure,
  fetchSiteCountyDropdownSuccess,
  fetchSiteCountyDropdownFailure,
  createSiteSuccess,
  createSiteFailure,
  fetchSiteSummarySuccess,
  fetchSiteSummaryFailure,
  fetchSiteSummaryUsersSuccess,
  fetchSiteSummaryUsersFailure
} from './actions';
import {
  FETCH_SITE_LIST_REQUEST,
  FETCH_ACCOUNT_DROPDOWN_REQUEST,
  FETCH_OPERATING_UNIT_DROPDOWN_REQUEST,
  FETCH_COUNTY_DROPDOWN_REQUEST,
  CREATE_SITE_REQUEST,
  FETCH_SITE_SUMMARY_REQUEST,
  FETCH_SITE_USERS_REQUEST
} from './actionTypes';

/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchSiteList({ tenantId, skip, limit, search, failureCb }: IFetchSiteListRequest): SagaIterator {
  try {
    const {
      data: { data: sites, total }
    } = yield call(siteListService.fetchSiteList as any, { tenantId, limit, skip, search });
    const payload = { sites, total, limit };
    yield put(fetchSiteListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteListFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_ACCOUNT_DROPDOWN_REQUEST action
*/
function* fetchSiteAccountList({ tenantId }: IFetchAcccountDropdownRequest): SagaIterator {
  try {
    const {
      data: { data: accountList, total, limit }
    } = yield call(siteListService.fetchSiteAccount as any, { tenantId });
    const payload = { accountList, total, limit };
    yield put(fetchSiteAccountDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteAccountDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_OPERATING_UNIT_DROPDOWN_REQUEST action
*/
function* fetchSiteOperatingUnitList({ tenantId }: IFetchOperatingUnitDropdownRequest): SagaIterator {
  try {
    const {
      data: { data: operatingUnitList, total, limit }
    } = yield call(fetchOperatingUnitList as any, tenantId);
    const payload = { operatingUnitList, total, limit };
    yield put(fetchSiteOperatingUnitDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteOperatingUnitDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_STATE_DROPDOWN_REQUEST action
*/
function* fetchSiteCountyList(): SagaIterator {
  try {
    const {
      data: { data: countyList, total, limit, skip }
    } = yield call(siteListService.fetchSiteCounty as any);
    const payload = { countyList, total, limit, skip };
    yield put(fetchSiteCountyDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteCountyDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on CREATE_SITE_REQUEST action
*/
function* createSiteRequest({ data, successCb, failureCb }: ICreateSiteRequest): SagaIterator {
  try {
    yield call(siteListService.createSite as any, data);
    yield delay(Number(process.env.REACT_APP_ORG_SUCCESS_DELAY_TIME));
    successCb?.();
    yield put(createSiteSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createSiteFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_SITE_SUMMARY_REQUEST action
*/
function* fetchSiteSummaryRequest({ tenantId, id, failureCb }: IFetchSiteSummaryRequest): SagaIterator {
  try {
    const { data: siteSummary } = yield call(siteListService.fetchSiteSummary as any, tenantId, id);
    yield put(fetchSiteSummarySuccess(siteSummary));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteSummaryFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_SITE_USERS_REQUEST action
*/
function* fetchSiteSummaryusersRequest({
  tenantId,
  searchParams,
  limit,
  skip,
  successCb,
  failureCb
}: IFetchSiteSummaryUsersRequest): SagaIterator {
  try {
    const users = yield call(siteListService.fetchSiteUsers as any, {
      tenant_id: tenantId,
      searchParams,
      limit,
      skip
    });
    successCb?.(users.data.data, users.data.total);
    yield put(fetchSiteSummaryUsersSuccess(users.data.data));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteSummaryUsersFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* siteSaga() {
  yield all([takeLatest(FETCH_SITE_LIST_REQUEST, fetchSiteList)]);
  yield all([takeLatest(FETCH_ACCOUNT_DROPDOWN_REQUEST, fetchSiteAccountList)]);
  yield all([takeLatest(FETCH_OPERATING_UNIT_DROPDOWN_REQUEST, fetchSiteOperatingUnitList)]);
  yield all([takeLatest(FETCH_COUNTY_DROPDOWN_REQUEST, fetchSiteCountyList)]);
  yield all([takeLatest(CREATE_SITE_REQUEST, createSiteRequest)]);
  yield all([takeLatest(FETCH_SITE_SUMMARY_REQUEST, fetchSiteSummaryRequest)]);
  yield all([takeLatest(FETCH_SITE_USERS_REQUEST, fetchSiteSummaryusersRequest)]);
}

export default siteSaga;
