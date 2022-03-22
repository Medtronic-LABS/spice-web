import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as labtestService from '../../services/labtestAPI';
import {
  ICreateLabtestRequest,
  IDeleteLabtestRequest,
  IFetchLabtestByIdRequest,
  IFetchLabtestsRequest,
  IUpdateLabtestRequest
} from './types';
import * as labtestActions from './actions';
import {
  CREATE_LABTEST_REQUEST,
  DELETE_LABTEST_REQUEST,
  FETCH_LABTEST_BY_ID_REQUEST,
  FETCH_LABTEST_REQUEST,
  UPDATE_LABTEST_REQUEST
} from './actionTypes';

function* addLabTest({ data, successCb, failureCb }: ICreateLabtestRequest): SagaIterator {
  try {
    yield call(labtestService.addLabTest, data);
    yield put(labtestActions.createLabtestSuccess());
    successCb?.();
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

function* fetchLabTestById({ payload, successCb, failureCb }: IFetchLabtestByIdRequest): SagaIterator {
  try {
    const { data } = yield call(labtestService.fetchLabTestbyId, payload);
    yield put(labtestActions.fetchLabtestByIdSuccess(data));
    successCb?.(data);
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
    yield put(labtestActions.fetchLabtestByIdFailure());
  }
}

function* updateLabTest({ data, successCb, failureCb }: IUpdateLabtestRequest): SagaIterator {
  try {
    yield call(labtestService.updateLabTest, data);
    yield put(labtestActions.updateLabtestSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(labtestActions.updateLabtestFailure(e));
    }
  }
}

function* deleteLabtest({ data, successCb, failureCb }: IDeleteLabtestRequest): SagaIterator {
  try {
    yield call(labtestService.deleteLabtest, data);
    yield put(labtestActions.deleteLabtestSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(labtestActions.deleteLabtestFail(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
*/
function* labtestSaga() {
  yield all([takeLatest(CREATE_LABTEST_REQUEST, addLabTest)]);
  yield all([takeLatest(FETCH_LABTEST_REQUEST, fetchLabTest)]);
  yield all([takeLatest(UPDATE_LABTEST_REQUEST, updateLabTest)]);
  yield all([takeLatest(DELETE_LABTEST_REQUEST, deleteLabtest)]);
  yield all([takeLatest(FETCH_LABTEST_BY_ID_REQUEST, fetchLabTestById)]);
}

export default labtestSaga;
