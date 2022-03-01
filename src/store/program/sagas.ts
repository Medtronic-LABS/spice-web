import { SagaIterator } from 'redux-saga';
import { all, call, takeLatest, put } from 'redux-saga/effects';
import { FETCH_PROGRAM_LIST_REQUEST } from './actionTypes';
import { IFetchProgramListRequest } from './types';
import * as programService from '../../services/programAPI';
import { fetchProgramListFailure, fetchProgramListSuccess } from './actions';

function* fetchProgramList({ data, failureCb }: IFetchProgramListRequest): SagaIterator {
  try {
    const {
      data: { data: programs, total, limit }
    } = yield call(programService.fetchProgramList as any, data);
    const payload = { programs, total, limit };
    yield put(fetchProgramListSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchProgramListFailure(e));
    }
  }
}

function* programSaga() {
  yield all([takeLatest(FETCH_PROGRAM_LIST_REQUEST, fetchProgramList)]);
}

export default programSaga;
