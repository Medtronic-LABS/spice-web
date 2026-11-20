import * as DEVICE_WHITELIST_TYPES from './actionTypes';
import {
  IClearDeviceWhitelist,
  ICreateDeviceWhitelistPayload,
  ICreateDeviceWhitelistRequest,
  IDeviceWhitelist,
  IFetchDeviceWhitelistFailure,
  IFetchDeviceWhitelistRequest,
  IFetchDeviceWhitelistRequestPayload,
  IFetchDeviceWhitelistSuccess,
  IFetchDeviceWhitelistSuccessPayload,
  IUpdateDeviceWhitelistStatusPayload,
  IUpdateDeviceWhitelistStatusRequest
} from './types';

export const fetchDeviceWhitelistRequest = ({
  payload,
  successCb,
  failureCb
}: {
  payload: IFetchDeviceWhitelistRequestPayload;
  successCb?: (data: IFetchDeviceWhitelistSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchDeviceWhitelistRequest => ({
  type: DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_REQUEST,
  payload,
  successCb,
  failureCb
});

export const fetchDeviceWhitelistSuccess = (
  payload: IFetchDeviceWhitelistSuccessPayload
): IFetchDeviceWhitelistSuccess => ({
  type: DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_SUCCESS,
  payload
});

export const fetchDeviceWhitelistFailure = (error: Error): IFetchDeviceWhitelistFailure => ({
  type: DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_FAILURE,
  error
});

export const clearDeviceWhitelist = (): IClearDeviceWhitelist => ({
  type: DEVICE_WHITELIST_TYPES.CLEAR_DEVICE_WHITELIST
});

export const createDeviceWhitelistRequest = ({
  payload,
  successCb,
  failureCb
}: {
  payload: ICreateDeviceWhitelistPayload;
  successCb?: (data: IDeviceWhitelist) => void;
  failureCb?: (error: Error) => void;
}): ICreateDeviceWhitelistRequest => ({
  type: DEVICE_WHITELIST_TYPES.CREATE_DEVICE_WHITELIST_REQUEST,
  payload,
  successCb,
  failureCb
});

export const updateDeviceWhitelistStatusRequest = ({
  payload,
  successCb,
  failureCb
}: {
  payload: IUpdateDeviceWhitelistStatusPayload;
  successCb?: (data: IDeviceWhitelist) => void;
  failureCb?: (error: Error) => void;
}): IUpdateDeviceWhitelistStatusRequest => ({
  type: DEVICE_WHITELIST_TYPES.UPDATE_DEVICE_WHITELIST_STATUS_REQUEST,
  payload,
  successCb,
  failureCb
});
