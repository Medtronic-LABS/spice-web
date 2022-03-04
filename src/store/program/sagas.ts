import { SagaIterator } from 'redux-saga';
import { all, call, takeLatest, put } from 'redux-saga/effects';
import * as programService from '../../services/programAPI';
import {
  CREATE_PROGRAM_REQUEST,
  FETCH_PROGRAM_DETAILS_REQUEST,
  FETCH_PROGRAM_LIST_REQUEST,
  UPDATE_PROGRAM_REQUEST
} from './actionTypes';
import {
  ICreateProgramRequest,
  IFetchProgramDetailsRequest,
  IFetchProgramListRequest,
  IUpdateProgramRequest
} from './types';
import {
  fetchProgramListFailure,
  fetchProgramListSuccess,
  createProgramFail,
  createProgramSuccess,
  fetchProgramDetailsFailure,
  fetchProgramDetailsSuccess,
  updateProgramFail,
  updateProgramSuccess
} from './actions';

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
    yield call(programService.saveProgram as any, data);
    yield put(createProgramSuccess());
    successCb?.();
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createProgramFail(e));
    }
  }
}

/*
  Worker Saga: Fired on FETCH_PROGRAM_DETAILS_REQUEST action
*/
function* fetchProgramDetailsRequest({
  tenantId,
  id,
  successCb,
  failureCb
}: IFetchProgramDetailsRequest): SagaIterator {
  try {
    const { data: programDetails } = yield call(programService.fetchProgramDetails as any, {
      tenant_id: tenantId,
      _id: id
    });
    successCb?.(programDetails);
    yield put(fetchProgramDetailsSuccess(programDetails));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchProgramDetailsFailure());
    }
  }
}

/*
  Worker Saga: Fired on UPDATE_PROGRAM_REQUEST action
*/
function* updateProgramDetailsRequest({ data, successCb, failureCb }: IUpdateProgramRequest): SagaIterator {
  try {
    yield call(programService.updateProgramDetails as any, data);
    successCb?.();
    yield put(updateProgramSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateProgramFail());
    }
  }
}

function* programSaga() {
  yield all([takeLatest(FETCH_PROGRAM_LIST_REQUEST, fetchProgramList)]);
  yield all([takeLatest(CREATE_PROGRAM_REQUEST, createProgram)]);
  yield all([takeLatest(FETCH_PROGRAM_DETAILS_REQUEST, fetchProgramDetailsRequest)]);
  yield all([takeLatest(UPDATE_PROGRAM_REQUEST, updateProgramDetailsRequest)]);
}

export default programSaga;
