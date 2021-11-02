import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import { IFetchMedicationListReq } from './types';
import * as medicationService from '../../services/medicationAPI';
import { fetchMedicationlistFail, fetchMedicationListSuccess } from './actions';
import { FETCH_MEDICATIONS_LIST_REQUEST } from './actionTypes';

function* fetchMedicationList({ skip, limit, search, payload, failureCb }: IFetchMedicationListReq): SagaIterator {
  const { tenantId, countryId } = payload;
  try {
    const {
      data: { data: list, total }
    } = yield call(medicationService.getMedicationList as any, skip, limit, tenantId, countryId, search);
    const payload = { list, total };
    yield put(fetchMedicationListSuccess(payload));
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
