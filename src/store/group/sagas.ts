import { SagaIterator } from 'redux-saga';

import * as groupService from '../../services/groupAPI';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import { fetchSiteOperatingUnitDropdownFailure } from '../site/actions';
import {
  createGroupFailure,
  createGroupSuccess,
  fetchAccountDropdownFailure,
  fetchAccountDropdownSuccess,
  fetchGroupDetailFailure,
  fetchGroupDetailSuccess,
  fetchLanguageDropdownFailure,
  fetchLanguageDropdownSuccess,
  fetchOperatingUnitDropdownSuccess,
  fetchSiteDropdownFailure,
  fetchSiteDropdownSuccess,
  deleteGroupFail,
  deleteGroupSuccess,
  fetchGroupListFailure,
  fetchGroupListSuccess,
  updateGroupDetailFailure,
  updateGroupDetailSuccess
} from './actions';
import {
  CREATE_GROUP_REQUEST,
  FETCH_ACCOUNT_DROPDOWN_REQUEST,
  FETCH_GROUP_DETAIL_REQUEST,
  FETCH_LANGUAGE_DROPDOWN_REQUEST,
  FETCH_OPERATING_UNIT_DROPDOWN_REQUEST,
  FETCH_SITE_DROPDOWN_REQUEST,
  DELETE_GROUP_REQUEST,
  FETCH_GROUP_LIST_REQUEST,
  UPDATE_GROUP_DETAIL_REQUEST
} from './actionTypes';
import {
  ICreateGroupRequest,
  IFetchAcccountDropdownRequest,
  IFetchGroupDetailRequest,
  IFetchOperatingUnitDropdownRequest,
  IFetchSiteDropdownRequest,
  IDeleteGroupRequest,
  IFetchGroupListRequest,
  IUpdateGroupDetailRequest
} from './types';

function* fetchGroupList({ data, failureCb }: IFetchGroupListRequest): SagaIterator {
  try {
    const {
      data: { data: groups, total, limit }
    } = yield call(groupService.fetchGroupList as any, data);
    const payload = { groups, total, limit };
    yield put(fetchGroupListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchGroupListFailure(e));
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
    } = yield call(groupService.fetchAccount as any, { tenantId });
    const payload = { accountList, total, limit };
    yield put(fetchAccountDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchAccountDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_OPERATING_UNIT_DROPDOWN_REQUEST action
*/
function* fetchOperatingUnitList({ tenantId }: IFetchOperatingUnitDropdownRequest): SagaIterator {
  try {
    const {
      data: { data: operatingUnitList, total, limit }
    } = yield call(groupService.fetchOperatingUnit as any, { tenantId });
    const payload = { operatingUnitList, total, limit };
    yield put(fetchOperatingUnitDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteOperatingUnitDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_SITE_DROPDOWN_REQUEST action
*/
function* fetchSiteList({ tenantId }: IFetchSiteDropdownRequest): SagaIterator {
  try {
    const {
      data: { data: siteList, total, limit }
    } = yield call(groupService.fetchSite as any, { tenantId });
    const payload = { siteList, total, limit };
    yield put(fetchSiteDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchSiteDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_LANGUAGE_DROPDOWN_REQUEST action
*/
function* fetchLanguageList(): SagaIterator {
  try {
    const {
      data: { data: languageList, total, limit, skip }
    } = yield call(groupService.fetchLanguage as any);
    const payload = { languageList, total, limit, skip };
    yield put(fetchLanguageDropdownSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      yield put(fetchLanguageDropdownFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on CREATE_GROUP_REQUEST action
*/
function* createGroup({ data, successCb, failureCb }: ICreateGroupRequest): SagaIterator {
  try {
    yield call(groupService.createGroup as any, data);
    successCb?.();
    yield put(createGroupSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createGroupFailure(e));
    }
  }
}
function* deleteGroup({ data, successCb, failureCb }: IDeleteGroupRequest): SagaIterator {
  try {
    yield call(groupService.deleteGroup, data);
    successCb?.();
    yield put(deleteGroupSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deleteGroupFail(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_GROUP_DETAIL_REQUEST action
*/
function* fetchGroupDetails({ data, successCb, failureCb }: IFetchGroupDetailRequest): SagaIterator {
  try {
    const { data: groupDetails } = yield call(groupService.fetchGroupDetails as any, data);
    successCb?.(groupDetails);
    yield put(fetchGroupDetailSuccess(groupDetails));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchGroupDetailFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on UPDATE_GROUP_DETAIL_REQUEST action
*/
function* updateGroupDetails({ data, successCb, failureCb }: IUpdateGroupDetailRequest): SagaIterator {
  try {
    yield call(groupService.updateGroupDetails as any, data);
    successCb?.();
    yield put(updateGroupDetailSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateGroupDetailFailure(e));
    }
  }
}

function* groupSaga() {
  yield all([takeLatest(FETCH_GROUP_LIST_REQUEST, fetchGroupList)]);
  yield all([takeLatest(FETCH_ACCOUNT_DROPDOWN_REQUEST, fetchSiteAccountList)]);
  yield all([takeLatest(FETCH_OPERATING_UNIT_DROPDOWN_REQUEST, fetchOperatingUnitList)]);
  yield all([takeLatest(FETCH_SITE_DROPDOWN_REQUEST, fetchSiteList)]);
  yield all([takeLatest(FETCH_LANGUAGE_DROPDOWN_REQUEST, fetchLanguageList)]);
  yield all([takeLatest(CREATE_GROUP_REQUEST, createGroup)]);
  yield all([takeLatest(DELETE_GROUP_REQUEST, deleteGroup)]);
  yield all([takeLatest(FETCH_GROUP_DETAIL_REQUEST, fetchGroupDetails)]);
  yield all([takeLatest(UPDATE_GROUP_DETAIL_REQUEST, updateGroupDetails)]);
}

export default groupSaga;
