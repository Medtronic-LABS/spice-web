import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import { IFetchMedicationListReq } from './types';
import * as medicationService from '../../services/medicationAPI';
import { fetchMedicationlistFail, fetchMedicationListSuccess } from './actions';
import { FETCH_MEDICATIONS_LIST_REQUEST } from './actionTypes';

function* fetchMedicationList({
  skip,
  limit,
  search,
  payload: { tenantId, countryId },
  failureCb
}: IFetchMedicationListReq): SagaIterator {
  try {
    const {
      data: { data: list, total }
    } = yield call(medicationService.getMedicationList, skip, limit, tenantId, countryId, search);
    const response = { list, total };
    yield put(fetchMedicationListSuccess(response));
  } catch (e: any) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchMedicationlistFail(e));
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* medicationSaga() {
  yield all([takeLatest(FETCH_MEDICATIONS_LIST_REQUEST, fetchMedicationList)]);
}

export default medicationSaga;
