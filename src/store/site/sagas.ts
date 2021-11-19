import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import { fetchOperatingUnitList } from '../../services/operatingUnitAPI';

import * as siteListService from '../../services/siteAPI';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ICreateSiteRequest
} from '../site/types';
import {
  fetchSiteListSuccess,
  fetchSiteListFailure,
  fetchSiteAccountDropdownSuccess,
  fetchSiteAccountDropdownFailure,
  fetchSiteOperaingUnitDropdownSuccess,
  fetchSiteOperaingUnitDropdownFailure,
  fetchSiteCountyDropdownSuccess,
  fetchSiteCountyDropdownFailure,
  createSiteSuccess,
  createSiteFailure
} from './actions';
import {
  FETCH_SITE_LIST_REQUEST,
  FETCH_ACCOUNT_DROPDOWN_REQUEST,
  FETCH_OPERATING_UNIT_DROPDOWN_REQUEST,
  FETCH_COUNTY_DROPDOWN_REQUEST,
  CREATE_SITE_REQUEST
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
    yield put(fetchSiteOperaingUnitDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteOperaingUnitDropdownFailure(e));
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
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* siteSaga() {
  yield all([takeLatest(FETCH_SITE_LIST_REQUEST, fetchSiteList)]);
  yield all([takeLatest(FETCH_ACCOUNT_DROPDOWN_REQUEST, fetchSiteAccountList)]);
  yield all([takeLatest(FETCH_OPERATING_UNIT_DROPDOWN_REQUEST, fetchSiteOperatingUnitList)]);
  yield all([takeLatest(FETCH_COUNTY_DROPDOWN_REQUEST, fetchSiteCountyList)]);
  yield all([takeLatest(CREATE_SITE_REQUEST, createSiteRequest)]);
}

export default siteSaga;
