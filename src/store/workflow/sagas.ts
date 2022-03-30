import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import * as workflowService from '../../services/workflowAPI';
import { ICustomizeFormRequest, IFetchFormMetaRequest } from './types';
import * as workflowActions from './actions';
import { CUSTOMIZE_FORM_REQUEST, FETCH_FORM_META_REQUEST } from './actionTypes';

/*
  Worker Saga: Fired on FETCH_AccountS_REQUEST action
*/
function* fetchFormMeta({ formType, successCb, failureCb }: IFetchFormMetaRequest): SagaIterator {
  try {
    const {
      data: { components = [] }
    } = yield call(workflowService.fetchFormMeta, formType);
    components.forEach((obj: { key: string; type: string; label: string }) => {
      obj.label = obj.key
        .split('_')
        .map((str: string) => `${str.charAt(0).toUpperCase()}${str.slice(1)}`)
        .join(' ');
    });
    successCb?.(components);
    yield put(
      workflowActions.fetchFormMetaSuccess({
        formType,
        payload: components
      })
    );
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(workflowActions.fetchFormMetaFailure());
    }
  }
}

function* customizeForm({ formType, payload, tenantId, regionId }: ICustomizeFormRequest): SagaIterator {
  try {
    yield call(workflowService.createRegionCustomization as any, {
      formType,
      payload,
      tenantId,
      regionId
    });
    yield put(workflowActions.customizeFormSuccess());
  } catch (e) {
    yield put(workflowActions.customizeFormFailure());
  }
}

/*
  Starts worker saga on latest dispatched specific action.
*/
function* workflowSaga() {
  yield all([takeLatest(FETCH_FORM_META_REQUEST, fetchFormMeta)]);
  yield all([takeLatest(CUSTOMIZE_FORM_REQUEST, customizeForm)]);
}

export default workflowSaga;
