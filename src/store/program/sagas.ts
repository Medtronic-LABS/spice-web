import { SagaIterator } from 'redux-saga';
import { all, call, takeLatest, put } from 'redux-saga/effects';
import * as programService from '../../services/programAPI';
import { fetchProgramListFailure, fetchProgramListSuccess } from './actions';
import { CREATE_PROGRAM_REQUEST, FETCH_PROGRAM_LIST_REQUEST } from './actionTypes';
import { ICreateProgramRequest, IFetchProgramListRequest } from './types';
import * as programServices from '../../services/programAPI';
import { createProgramFail, createProgramSuccess } from './actions';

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

function* createProgram({ data, successCb, failureCb }: ICreateProgramRequest): SagaIterator {
  try {
    yield call(programServices.saveProgram as any, data);
    yield put(createProgramSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createProgramFail(e));
    }
  }
}

function* programSaga() {
  yield all([takeLatest(FETCH_PROGRAM_LIST_REQUEST, fetchProgramList)]);
  yield all([takeLatest(CREATE_PROGRAM_REQUEST, createProgram)]);
}

export default programSaga;
