import { SagaIterator } from 'redux-saga';
import { all, call, takeLatest } from 'redux-saga/effects';
import { FETCH_PROGRAM_LIST_REQUEST } from './actionTypes';
import { IFetchProgramListRequest } from './types';
import * as programServices from '../../services/programAPI';

function* fetchProgramList({ failureCb }: IFetchProgramListRequest): SagaIterator {
  try {
    yield call(programServices.fetchProgramList);
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
  }
}

function* programSaga() {
  yield all([takeLatest(FETCH_PROGRAM_LIST_REQUEST, fetchProgramList)]);
}

export default programSaga;
