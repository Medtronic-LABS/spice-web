import { SagaIterator } from 'redux-saga';

import * as groupService from '../../services/groupAPI';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import { fetchGroupListFailure, fetchGroupListSuccess } from './actions';
import { FETCH_GROUP_LIST_REQUEST } from './actionTypes';
import { IFetchGroupListRequest } from './types';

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

function* groupSaga() {
  yield all([takeLatest(FETCH_GROUP_LIST_REQUEST, fetchGroupList)]);
}

export default groupSaga;
