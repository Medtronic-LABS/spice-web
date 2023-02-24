import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest, select } from 'redux-saga/effects';
import { AppState } from '../rootReducer';

import * as siteListService from '../../services/siteAPI';
import {
  IFetchSiteListRequest,
  ICreateSiteRequest,
  IFetchSiteSummaryRequest,
  IFetchSiteSummaryUsersRequest,
  IUpdateSiteDetailsRequest,
  ICreateSiteUserRequest,
  IUpdateSiteUserRequest,
  IDeleteSiteUserRequest,
  IFetchSiteUserListRequest,
  ISubCountyRequest,
  IFetchSiteDashboardListRequest,
  IFetchSiteDropdownRequest,
  IFetchCountyDropdownRequest
} from '../site/types';
import {
  fetchSiteListSuccess,
  fetchSiteListFailure,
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
  fetchSiteDashboardListFailure,
  fetchSiteDropdownFailure,
  fetchSiteDropdownSuccess
} from './actions';
import {
  FETCH_SITE_LIST_REQUEST,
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
  FETCH_SITE_DASHBOARD_LIST_REQUEST,
  FETCH_SITE_DROPDOWN_REQUEST
} from './actionTypes';
import APPCONSTANTS from '../../constants/appConstants';

/*
  Worker Saga: Fired on FETCH_REGIONS_REQUEST action
*/
function* fetchSiteList({ tenantId, skip, limit, search, failureCb }: IFetchSiteListRequest): SagaIterator {
  try {
    const {
      data: { entityList: sites, totalCount: total }
    } = yield call(siteListService.fetchSiteList as any, { tenantId, limit, skip, search });
    const payload = { sites: sites || [], total, limit };
    yield put(fetchSiteListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteListFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_STATE_DROPDOWN_REQUEST action
*/
function* fetchSiteCountyList({ countryId }: IFetchCountyDropdownRequest): SagaIterator {
  try {
    const { data: countyList } = yield call(siteListService.fetchSiteCounty as any, countryId);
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
      data: { entityList: subCountyList }
    } = yield call(siteListService.fetchSubCounty as any, countyId.countyId);
    const payload = { subCountyList: subCountyList || [] };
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
    const { data: cultureList, total, limit, skip } = yield call(siteListService.fetchSiteCulture as any);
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
    successCb?.(siteSummary.entity);
    yield put(fetchSiteSummarySuccess(siteSummary.entity));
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
      data: { entityList: siteUsers, totalCount: total }
    } = yield call(siteListService.fetchSiteUserList as any, { tenantId, limit, skip, searchTerm: search });
    const payload = { siteUsers: siteUsers || [], total, limit };
    payload.siteUsers.forEach((siteUser: any) => {
      siteUser.organizationName = siteUser.defaultOrganizationName;
      const userRolesLength = siteUser.roles.length;
      siteUser.roles = siteUser.roles.filter((role: any) => {
        return role.name !== APPCONSTANTS.RED_RISK_USER;
      });
      const userRolesUpdatedLength = siteUser.roles.length;
      siteUser.redRisk = userRolesLength !== userRolesUpdatedLength ? true : false;
      siteUser.roleName = siteUser.roles[0]?.name;
    });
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

function* deleteSiteUserRequest({
  data,
  isAllSites = false,
  successCb,
  failureCb
}: IDeleteSiteUserRequest): SagaIterator {
  try {
    isAllSites
      ? yield call(siteListService.deleteAllSiteUser as any, data)
      : yield call(siteListService.deleteSiteUser as any, data);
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
    const {
      data: { entityList: users, totalCount }
    } = yield call(siteListService.fetchSiteUsers as any, {
      tenantId,
      searchParams,
      limit,
      skip
    });
    const userList = (users || []).map((user: any) => {
      const userRolesLength = user.roles.length;
      user.roles = user.roles.filter((role: any) => {
        return role.name !== APPCONSTANTS.RED_RISK_USER;
      });
      const userRolesUpdatedLength = user.roles.length;
      user.redRisk = userRolesLength !== userRolesUpdatedLength ? true : false;
      user.roleName = user.roles[0].name;
      return user;
    });
    successCb?.(userList, totalCount || 0);
    yield put(fetchSiteSummaryUsersSuccess(userList));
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
      data: { entityList: siteDashboardList, totalCount: total }
    } = yield call(siteListService.fetchSiteList as any, { tenantId, limit, skip, undefined, search });
    const payload = { siteDashboardList: siteDashboardList || [], total, isLoadMore };
    successCb?.(payload);
    yield put(fetchSiteDashboardListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchSiteDashboardListFailure(e));
    }
  }
}

function* fetchSitesForDropdown({ tenantId, regionTenantId }: IFetchSiteDropdownRequest): SagaIterator {
  try {
    const {
      data: { entityList: siteList, totalCount, limit }
    } = yield call(siteListService.getSitesForDropdown as any, { tenantId });
    const payload = { siteList: siteList || [], total: totalCount, limit, regionTenantId: regionTenantId || '' };
    yield put(fetchSiteDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteDropdownFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* siteSaga() {
  yield all([takeLatest(FETCH_SITE_LIST_REQUEST, fetchSiteList)]);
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
  yield all([takeLatest(FETCH_SITE_DROPDOWN_REQUEST, fetchSitesForDropdown)]);
}

export default siteSaga;
