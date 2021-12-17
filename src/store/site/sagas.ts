import { SagaIterator } from 'redux-saga';
import { all, call, delay, put, takeLatest, select } from 'redux-saga/effects';
import { AppState } from '../rootReducer';

import { fetchOperatingUnitList } from '../../services/operatingUnitAPI';

import * as siteListService from '../../services/siteAPI';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ICreateSiteRequest,
  IFetchSiteSummaryRequest,
  IFetchSiteSummaryUsersRequest,
  IUpdateSiteDetailsRequest,
  ICreateSiteUserRequest,
  IUpdateSiteUserRequest,
  IDeleteSiteUserRequest,
  IFetchSiteUserListRequest,
  ISubCountyRequest,
  IFetchSiteDashboardListRequest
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
  fetchSiteSummaryUsersFailure,
  updateSiteDetailsSuccess,
  updateSiteDetailsFailure,
  createSiteUserSuccess,
  createSiteUserFailure,
  updateSiteUserSuccess,
  updateSiteUserFailure,
  fetchCultureDropdownSuccess,
  fetchCultureDropdownFailure,
  deleteSiteUserSuccess,
  deleteSiteUserFailure,
  fetchSiteUserListSuccess,
  fetchSiteUserListFailure,
  fetchSubCountyDropdownSuccess,
  fetchSubCountyDropdownFailure,
  fetchSiteDashboardListSuccess,
  fetchSiteDashboardListFailure
} from './actions';
import {
  FETCH_SITE_LIST_REQUEST,
  FETCH_ACCOUNT_DROPDOWN_REQUEST,
  FETCH_OPERATING_UNIT_DROPDOWN_REQUEST,
  FETCH_COUNTY_DROPDOWN_REQUEST,
  CREATE_SITE_REQUEST,
  FETCH_SITE_SUMMARY_REQUEST,
  FETCH_SITE_USERS_REQUEST,
  CREATE_SITE_USER_REQUEST,
  UPDATE_SITE_DETAILS_REQUEST,
  UPDATE_SITE_USER_REQUEST,
  FETCH_CULTURE_DROPDOWN_REQUEST,
  FETCH_SITE_USER_LIST_REQUEST,
  DELETE_SITE_USER_REQUEST,
  FETCH_SUB_COUNTY_DROPDOWN_REQUEST,
  FETCH_SITE_DASHBOARD_LIST_REQUEST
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
      data: { data: countyList }
    } = yield call(siteListService.fetchSiteCounty as any);
    const payload = { countyList };
    yield put(fetchSiteCountyDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteCountyDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_DISTRICT_DROPDOWN_REQUEST action
*/
function* fetchSubCountyList(countyId: ISubCountyRequest): SagaIterator {
  try {
    const {
      data: { data: subCountyList }
    } = yield call(siteListService.fetchSubCounty as any, countyId.countyId);
    const payload = { subCountyList };
    yield put(fetchSubCountyDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSubCountyDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_CULTURE_DROPDOWN_REQUEST action
*/
function* fetchSiteCultureList(): SagaIterator {
  try {
    const {
      data: { data: cultureList, total, limit, skip }
    } = yield call(siteListService.fetchSiteCulture as any);
    const payload = { cultureList, total, limit, skip };
    yield put(fetchCultureDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchCultureDropdownFailure(e));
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
function* fetchSiteSummaryRequest({ tenantId, id, successCb, failureCb }: IFetchSiteSummaryRequest): SagaIterator {
  try {
    const { data: siteSummary } = yield call(siteListService.fetchSiteSummary as any, tenantId, id);
    successCb?.(siteSummary);
    yield put(fetchSiteSummarySuccess(siteSummary));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteSummaryFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on UPDATE_SITE_BASIC_DETAILS_REQUEST action
*/
function* updateSiteDetailsRequest({ data, successCb, failureCb }: IUpdateSiteDetailsRequest): SagaIterator {
  try {
    yield call(siteListService.updateSiteDetails as any, data);
    successCb?.();
    yield put(updateSiteDetailsSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateSiteDetailsFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_SITE_USER_LIST_REQUEST action
*/
function* fetchSiteUserList({ tenantId, skip, limit, search, failureCb }: IFetchSiteUserListRequest): SagaIterator {
  try {
    const {
      data: { data: siteUsers, total }
    } = yield call(siteListService.fetchSiteUserList as any, { tenantId, limit, skip, search });
    const payload = { siteUsers, total, limit };
    yield put(fetchSiteUserListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteUserListFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on DELETE_SITE_USER_REQUEST action
*/

function* deleteSiteUserRequest({ data, successCb, failureCb }: IDeleteSiteUserRequest): SagaIterator {
  try {
    yield call(siteListService.deleteSiteUser as any, data);
    yield put(deleteSiteUserSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deleteSiteUserFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on CREATE_SITE_USER_REQUEST action
*/
function* createSiteUserRequest({ data, successCb, failureCb }: ICreateSiteUserRequest): SagaIterator {
  try {
    yield call(siteListService.addSiteUser as any, data);
    successCb?.();
    yield put(createSiteUserSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createSiteUserFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on UPDATE_SITE_USER_REQUEST action
*/
function* updateSiteUserRequest({ data, successCb, failureCb }: IUpdateSiteUserRequest): SagaIterator {
  try {
    yield call(siteListService.updateSiteUser as any, data);
    successCb?.();
    yield put(updateSiteUserSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateSiteUserFailure(e));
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

function* fetchSiteDashboardList({
  isLoadMore,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: IFetchSiteDashboardListRequest): SagaIterator {
  try {
    const tenantId = yield select((state: AppState) => state.user.user.tenantId);
    const {
      data: { data: siteDashboardList, total }
    } = yield call(siteListService.fetchSiteList as any, { tenantId, limit, skip, undefined, search });
    const payload = { siteDashboardList, total, isLoadMore };
    successCb?.(payload);
    yield put(fetchSiteDashboardListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteDashboardListFailure(e));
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
  yield all([takeLatest(FETCH_SUB_COUNTY_DROPDOWN_REQUEST, fetchSubCountyList)]);
  yield all([takeLatest(CREATE_SITE_REQUEST, createSiteRequest)]);
  yield all([takeLatest(FETCH_SITE_SUMMARY_REQUEST, fetchSiteSummaryRequest)]);
  yield all([takeLatest(FETCH_SITE_USERS_REQUEST, fetchSiteSummaryusersRequest)]);
  yield all([takeLatest(UPDATE_SITE_DETAILS_REQUEST, updateSiteDetailsRequest)]);
  yield all([takeLatest(FETCH_SITE_USER_LIST_REQUEST, fetchSiteUserList)]);
  yield all([takeLatest(DELETE_SITE_USER_REQUEST, deleteSiteUserRequest)]);
  yield all([takeLatest(UPDATE_SITE_USER_REQUEST, updateSiteUserRequest)]);
  yield all([takeLatest(CREATE_SITE_USER_REQUEST, createSiteUserRequest)]);
  yield all([takeLatest(FETCH_CULTURE_DROPDOWN_REQUEST, fetchSiteCultureList)]);
  yield all([takeLatest(FETCH_SITE_DASHBOARD_LIST_REQUEST, fetchSiteDashboardList)]);
}

export default siteSaga;
