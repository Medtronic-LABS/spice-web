import { SagaIterator } from 'redux-saga';
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects';

import * as deviceWhitelistService from '../../services/deviceWhitelistAPI';
import {
  ICreateDeviceWhitelistRequest,
  IFetchDeviceWhitelistRequest,
  IUpdateDeviceWhitelistStatusRequest
} from './types';
import * as deviceWhitelistActions from './actions';
import {
  CREATE_DEVICE_WHITELIST_REQUEST,
  FETCH_DEVICE_WHITELIST_REQUEST,
  UPDATE_DEVICE_WHITELIST_STATUS_REQUEST
} from './actionTypes';

/**
 * Worker saga: fetches one page of whitelisted devices via GET /user-service/user/device-whitelist
 */
export function* fetchDeviceWhitelistSaga({ payload, successCb, failureCb }: IFetchDeviceWhitelistRequest): SagaIterator {
  try {
    const { data } = yield call(deviceWhitelistService.fetchDeviceWhitelist as any, payload);
    const deviceWhitelist = data?.entityList ?? [];
    const totalCount = data?.totalCount ?? 0;
    const successPayload = { deviceWhitelist, totalCount };
    successCb?.(successPayload);
    yield put(deviceWhitelistActions.fetchDeviceWhitelistSuccess(successPayload));
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
      yield put(deviceWhitelistActions.fetchDeviceWhitelistFailure(e));
    }
  }
}

/**
 * Worker saga: whitelists a new device via POST /user-service/user/device-whitelist
 */
export function* createDeviceWhitelistSaga({ payload, successCb, failureCb }: ICreateDeviceWhitelistRequest): SagaIterator {
  try {
    const { data } = yield call(deviceWhitelistService.createDeviceWhitelist as any, payload);
    successCb?.(data?.entity);
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
  }
}

/**
 * Worker saga: activates or deactivates a whitelisted device via PUT /user-service/user/device-whitelist/{id}
 */
export function* updateDeviceWhitelistStatusSaga({
  payload,
  successCb,
  failureCb
}: IUpdateDeviceWhitelistStatusRequest): SagaIterator {
  try {
    const { data } = yield call(deviceWhitelistService.updateDeviceWhitelistStatus as any, payload);
    successCb?.(data?.entity);
  } catch (e) {
    if (e instanceof Error) {
      failureCb?.(e);
    }
  }
}

function* deviceWhitelistSaga(): SagaIterator {
  yield takeLatest(FETCH_DEVICE_WHITELIST_REQUEST, fetchDeviceWhitelistSaga);
  yield takeEvery(CREATE_DEVICE_WHITELIST_REQUEST, createDeviceWhitelistSaga);
  yield takeEvery(UPDATE_DEVICE_WHITELIST_STATUS_REQUEST, updateDeviceWhitelistStatusSaga);
}

export default deviceWhitelistSaga;
