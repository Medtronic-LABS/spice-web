import { SagaIterator } from 'redux-saga';

import * as groupService from '../../services/groupAPI';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import {
  createGroupFailure,
  createGroupSuccess,
  fetchGroupDetailFailure,
  fetchGroupDetailSuccess,
  fetchLanguageDropdownFailure,
  fetchLanguageDropdownSuccess,
  deleteGroupFail,
  deleteGroupSuccess,
  fetchGroupListFailure,
  fetchGroupListSuccess,
  updateGroupDetailFailure,
  updateGroupDetailSuccess
} from './actions';
import {
  CREATE_GROUP_REQUEST,
  FETCH_GROUP_DETAIL_REQUEST,
  FETCH_LANGUAGE_DROPDOWN_REQUEST,
  DELETE_GROUP_REQUEST,
  FETCH_GROUP_LIST_REQUEST,
  UPDATE_GROUP_DETAIL_REQUEST
} from './actionTypes';
import {
  ICreateGroupRequest,
  IFetchGroupDetailRequest,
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
  yield all([takeLatest(FETCH_LANGUAGE_DROPDOWN_REQUEST, fetchLanguageList)]);
  yield all([takeLatest(CREATE_GROUP_REQUEST, createGroup)]);
  yield all([takeLatest(DELETE_GROUP_REQUEST, deleteGroup)]);
  yield all([takeLatest(FETCH_GROUP_DETAIL_REQUEST, fetchGroupDetails)]);
  yield all([takeLatest(UPDATE_GROUP_DETAIL_REQUEST, updateGroupDetails)]);
}

export default groupSaga;
