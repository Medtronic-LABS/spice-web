import { runSaga } from 'redux-saga';
import * as deviceWhitelistService from '../../../services/deviceWhitelistAPI';
import * as ACTION_TYPES from '../actionTypes';
import {
  createDeviceWhitelistSaga,
  fetchDeviceWhitelistSaga,
  updateDeviceWhitelistStatusSaga
} from '../sagas';
import reducer, { initialState } from '../reducer';
import { clearDeviceWhitelist, fetchDeviceWhitelistFailure, fetchDeviceWhitelistSuccess } from '../actions';

const device = {
  id: 1,
  deviceId: 'qa-device',
  description: null,
  active: true,
  createdBy: 'super.admin',
  createdAt: '2026-11-01T10:00:00Z',
  updatedAt: '2026-11-01T10:00:00Z'
};

describe('deviceWhitelist sagas', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches the list and dispatches success with entityList and totalCount', async () => {
    jest
      .spyOn(deviceWhitelistService, 'fetchDeviceWhitelist')
      .mockImplementation(() => Promise.resolve({ data: { entityList: [device], totalCount: 1 } }) as any);
    const dispatched: any[] = [];
    const successCb = jest.fn();

    await runSaga(
      { dispatch: (action) => dispatched.push(action) },
      fetchDeviceWhitelistSaga as any,
      { type: ACTION_TYPES.FETCH_DEVICE_WHITELIST_REQUEST, payload: { page: 0, size: 10 }, successCb }
    ).toPromise();

    const successPayload = { deviceWhitelist: [device], totalCount: 1 };
    expect(successCb).toHaveBeenCalledWith(successPayload);
    expect(dispatched).toEqual([fetchDeviceWhitelistSuccess(successPayload)]);
  });

  it('dispatches failure and calls failureCb when the fetch fails', async () => {
    const error = new Error('boom');
    jest.spyOn(deviceWhitelistService, 'fetchDeviceWhitelist').mockImplementation(() => Promise.reject(error));
    const dispatched: any[] = [];
    const failureCb = jest.fn();

    await runSaga(
      { dispatch: (action) => dispatched.push(action) },
      fetchDeviceWhitelistSaga as any,
      { type: ACTION_TYPES.FETCH_DEVICE_WHITELIST_REQUEST, payload: { page: 0, size: 10 }, failureCb }
    ).toPromise();

    expect(failureCb).toHaveBeenCalledWith(error);
    expect(dispatched).toEqual([fetchDeviceWhitelistFailure(error)]);
  });

  it('creates a device and passes the created entity to successCb', async () => {
    jest
      .spyOn(deviceWhitelistService, 'createDeviceWhitelist')
      .mockImplementation(() => Promise.resolve({ data: { entity: device } }) as any);
    const successCb = jest.fn();

    await runSaga({}, createDeviceWhitelistSaga as any, {
      type: ACTION_TYPES.CREATE_DEVICE_WHITELIST_REQUEST,
      payload: { deviceId: 'qa-device' },
      successCb
    }).toPromise();

    expect(successCb).toHaveBeenCalledWith(device);
  });

  it('calls failureCb when the status update fails', async () => {
    const error = new Error('conflict');
    jest.spyOn(deviceWhitelistService, 'updateDeviceWhitelistStatus').mockImplementation(() => Promise.reject(error));
    const failureCb = jest.fn();

    await runSaga({}, updateDeviceWhitelistStatusSaga as any, {
      type: ACTION_TYPES.UPDATE_DEVICE_WHITELIST_STATUS_REQUEST,
      payload: { id: 1, active: false },
      failureCb
    }).toPromise();

    expect(failureCb).toHaveBeenCalledWith(error);
  });
});

describe('deviceWhitelist reducer', () => {
  it('stores the fetched list and clears it again', () => {
    const loaded = reducer(initialState, fetchDeviceWhitelistSuccess({ deviceWhitelist: [device], totalCount: 1 }));
    expect(loaded).toEqual({ ...initialState, deviceWhitelist: [device], totalCount: 1 });
    expect(reducer(loaded, clearDeviceWhitelist())).toEqual(initialState);
  });
});
