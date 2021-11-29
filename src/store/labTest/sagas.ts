import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as labtestService from '../../services/labtestAPI';
import { ICreateLabtestRequest, IFetchLabtestsRequest } from './types';
import * as labtestActions from './actions';
import { CREATE_LABTEST_REQUEST, FETCH_LABTEST_REQUEST } from './actionTypes';

function* addLabTest({ data, successCb, failureCb }: ICreateLabtestRequest): SagaIterator {
  try {
    yield call(labtestService.addLabTest, data);
    successCb?.();
    yield put(labtestActions.createLabtestSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(labtestActions.createLabtestFailure());
    }
  }
}

function* fetchLabTest({ data, successCb, failureCb }: IFetchLabtestsRequest): SagaIterator {
  try {
    const {
      data: { data: labtests, total }
    } = yield call(labtestService.fetchLabTest, data);
    const payload = { labtests, total };
    yield put(labtestActions.fetchLabtestsSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(labtestActions.fetchLabtestsFailure(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
*/
function* labtestSaga() {
  yield all([takeLatest(CREATE_LABTEST_REQUEST, addLabTest)]);
  yield all([takeLatest(FETCH_LABTEST_REQUEST, fetchLabTest)]);
}

export default labtestSaga;
