import * as ACTION_TYPES from './actionTypes';

/**
 * One device_whitelist row, as returned by GET /user/device-whitelist. Mirrors the backend's
 * DeviceWhitelist entity. A whitelisted device may log in as any user without being bound, and only
 * rows with `active` set are honoured.
 */
export interface IDeviceWhitelist {
  id: number;
  deviceId: string;
  description: string | null;
  active: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Query params of GET /user/device-whitelist. `page` is zero-based and the server caps `size` at 100.
 */
export interface IFetchDeviceWhitelistRequestPayload {
  search?: string;
  active?: boolean | null;
  page: number;
  size: number;
}

export interface IFetchDeviceWhitelistSuccessPayload {
  deviceWhitelist: IDeviceWhitelist[];
  totalCount: number;
}

/**
 * Body of POST /user/device-whitelist. The server trims and lower-cases the device id before storing it.
 */
export interface ICreateDeviceWhitelistPayload {
  deviceId: string;
  description?: string;
}

/**
 * Path id and body of PUT /user/device-whitelist/{id}.
 */
export interface IUpdateDeviceWhitelistStatusPayload {
  id: number;
  active: boolean;
}

export interface IDeviceWhitelistState {
  deviceWhitelist: IDeviceWhitelist[];
  totalCount: number;
  loading: boolean;
  error: string | null | Error;
}

export interface IFetchDeviceWhitelistRequest {
  type: typeof ACTION_TYPES.FETCH_DEVICE_WHITELIST_REQUEST;
  payload: IFetchDeviceWhitelistRequestPayload;
  successCb?: (data: IFetchDeviceWhitelistSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchDeviceWhitelistSuccess {
  type: typeof ACTION_TYPES.FETCH_DEVICE_WHITELIST_SUCCESS;
  payload: IFetchDeviceWhitelistSuccessPayload;
}

export interface IFetchDeviceWhitelistFailure {
  type: typeof ACTION_TYPES.FETCH_DEVICE_WHITELIST_FAILURE;
  error: Error;
}

export interface IClearDeviceWhitelist {
  type: typeof ACTION_TYPES.CLEAR_DEVICE_WHITELIST;
}

export interface ICreateDeviceWhitelistRequest {
  type: typeof ACTION_TYPES.CREATE_DEVICE_WHITELIST_REQUEST;
  payload: ICreateDeviceWhitelistPayload;
  successCb?: (data: IDeviceWhitelist) => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateDeviceWhitelistStatusRequest {
  type: typeof ACTION_TYPES.UPDATE_DEVICE_WHITELIST_STATUS_REQUEST;
  payload: IUpdateDeviceWhitelistStatusPayload;
  successCb?: (data: IDeviceWhitelist) => void;
  failureCb?: (error: Error) => void;
}

export type DeviceWhitelistActions =
  | IFetchDeviceWhitelistRequest
  | IFetchDeviceWhitelistSuccess
  | IFetchDeviceWhitelistFailure
  | IClearDeviceWhitelist
  | ICreateDeviceWhitelistRequest
  | IUpdateDeviceWhitelistStatusRequest;
