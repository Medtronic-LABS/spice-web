import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import {
  ICreateMedicationRequest,
  IDeleteMedicationRequest,
  IFetchBrandReq,
  IFetchClassificationsReq,
  IFetchDosageUnitsRequest,
  IFetchMedicationListReq,
  IUpdateMedicationReq,
  IValidateMedication
} from './types';
import * as medicationService from '../../services/medicationAPI';
import {
  createMedicationFailure,
  createMedicationSuccess,
  deleteMedicationFail,
  deleteMedicationSuccess,
  fetchClassificationsFailure,
  fetchClassificationsSuccess,
  fetchDosageFormsFailure,
  fetchDosageFormsSuccess,
  fetchDosageUnitsFailure,
  fetchDosageUnitsSuccess,
  fetchMedicationBrandsFailure,
  fetchMedicationBrandsSuccess,
  fetchMedicationlistFail,
  fetchMedicationListSuccess,
  updateMedicationFail,
  updateMedicationSuccess
} from './actions';
import {
  CREATE_MEDICATION_REQUEST,
  DELETE_MEDICATION_REQUEST,
  FETCH_MEDICATIONS_LIST_REQUEST,
  FETCH_MEDICATION_BRANDS,
  FETCH_MEDICATION_CLASSIFICATIONS_REQUEST,
  FETCH_MEDICATION_DOSAGE_FORM,
  FETCH_MEDICATION_DOSAGE_UNIT_REQUEST,
  UPDATE_MEDICATION_REQUEST,
  VALIDATE_MEDICATION
} from './actionTypes';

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

function* fetchMedicationClassifications({ countryId }: IFetchClassificationsReq): SagaIterator {
  try {
    const { data } = yield call(medicationService.getMedicationClassifications as any, countryId);
    const payload = { classifications: data };
    yield put(fetchClassificationsSuccess(payload));
  } catch {
    yield put(fetchClassificationsFailure());
  }
}
function* fetchMedicationBrands({ countryId, classificationId, successCb }: IFetchBrandReq): SagaIterator {
  try {
    const { data } = yield call(medicationService.getMedicationBrands as any, countryId, classificationId);
    const payload = { brands: data };
    successCb?.(data);
    yield put(fetchMedicationBrandsSuccess(payload));
  } catch {
    yield put(fetchMedicationBrandsFailure());
  }
}
function* fetchMedicationDosageForms(): SagaIterator {
  try {
    const { data } = yield call(medicationService.getMedicationDosageForm as any);
    const payload = { dosageForms: data };
    yield put(fetchDosageFormsSuccess(payload));
  } catch {
    yield put(fetchDosageFormsFailure());
  }
}

/*
  Worker Saga: Fired on CREATE_MEDICATION_REQUEST action
*/
function* createMedication({ data, successCb, failureCb }: ICreateMedicationRequest): SagaIterator {
  try {
    yield call(medicationService.createMedication as any, data);
    successCb?.();
    yield put(createMedicationSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(createMedicationFailure(e));
    }
  }
}

/*
  Worker Saga: Fired on UPDATE_MEDICATION_REQUEST action
*/
function* updateMedication({ data, successCb, failureCb }: IUpdateMedicationReq): SagaIterator {
  try {
    const validationData = JSON.parse(JSON.stringify(data));
    delete validationData._id;
    const response = yield call(medicationService.validateMedication, validationData);
    if (response?.data?.success) {
      yield call(medicationService.updateMedication, data);
      successCb?.();
      yield put(updateMedicationSuccess());
    }
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(updateMedicationFail(e));
    }
  }
}

/*
  Worker Saga: Fired on DELETE_MEDICATION_REQUEST action
*/
function* deleteMedication({ data, successCb, failureCb }: IDeleteMedicationRequest): SagaIterator {
  try {
    yield call(medicationService.deleteMedication, data);
    successCb?.();
    yield put(deleteMedicationSuccess());
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deleteMedicationFail(e));
    }
  }
}

/*
  Worker Saga: Fired on VALIDATE_MEDICATION action
*/
function* validateMedication({ data, successCb, failureCb }: IValidateMedication): SagaIterator {
  try {
    const response = yield call(medicationService.validateMedication, data);
    if (response?.data?.success) {
      successCb?.();
    }
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
  }
}

/*
  Worker Saga: Fired on FETCH_MEDICATION_DOSAGE_UNIT_REQUEST action
*/
function* fetchMedicationDosageUnits({ failureCb, successCb }: IFetchDosageUnitsRequest): SagaIterator {
  try {
    const { data } = yield call(medicationService.getMedicationDosageUnits as any);
    const payload = { dosageUnits: data };
    successCb?.();
    yield put(fetchDosageUnitsSuccess(payload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(fetchDosageUnitsFailure());
    }
  }
}

/*
  Starts worker saga on latest dispatched specific action.
  Allows concurrent increments.
*/
function* medicationSaga() {
  yield all([takeLatest(FETCH_MEDICATIONS_LIST_REQUEST, fetchMedicationList)]);
  yield all([takeLatest(FETCH_MEDICATION_CLASSIFICATIONS_REQUEST, fetchMedicationClassifications)]);
  yield all([takeLatest(FETCH_MEDICATION_BRANDS, fetchMedicationBrands)]);
  yield all([takeLatest(FETCH_MEDICATION_DOSAGE_FORM, fetchMedicationDosageForms)]);
  yield all([takeLatest(CREATE_MEDICATION_REQUEST, createMedication)]);
  yield all([takeLatest(UPDATE_MEDICATION_REQUEST, updateMedication)]);
  yield all([takeLatest(DELETE_MEDICATION_REQUEST, deleteMedication)]);
  yield all([takeLatest(VALIDATE_MEDICATION, validateMedication)]);
  yield all([takeLatest(FETCH_MEDICATION_DOSAGE_UNIT_REQUEST, fetchMedicationDosageUnits)]);
}

export default medicationSaga;
