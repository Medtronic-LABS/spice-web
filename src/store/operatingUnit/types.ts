import { ITimezone } from '../user/types';
import * as ACTION_TYPES from './actionTypes';

export interface IOperatingUnit {
  name: string;
  _id: string;
  tenant_id: string;
}

export interface IOperatingUnitSummary {
  id: string;
  name: string;
  siteCount: number;
  groupCount: number;
  formDataId: string;
}

export interface IOperatingUnitList {
  name: string;
  email: string;
  address: string;
  county: string;
  accounts: string;
}

export interface IOperatingUnitState {
  operatingUnit?: IOperatingUnit;
  operatingUnitList: IOperatingUnitList[];
  operatingUnitDetail: IOperatingUnitDetail;
  operatingUnitDashboardList: IOperatingUnitSummary[];
  total: number;
  error?: string | null | Error;
  loading: boolean;
  loadingMore: boolean;
}

export interface IOperatingUnitAdmin {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
  country_code: string;
  phone_number: number;
  username: string;
  timezone: ITimezone | string;
  country?: string;
}

export interface IOperatingUnitDetail {
  _id: string;
  users: IOperatingUnitAdmin[];
  name: string;
  email: string;
  country: string;
  tenant_id: string;
  address: string;
  pincode: string;
  accounts: { _id: string; name: string };
  county: { _id: string; name: string };
}

export interface IFetchOperaingUnitsSuccessPayload {
  operatingUnitDashboardList: IOperatingUnitSummary[];
  total: number;
  isLoadMore?: boolean;
}

export interface IFetchOperaingUnitsRequest {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST;
  isLoadMore?: boolean;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchOperaingUnitsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchOperaingUnitsSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS;
  payload: IFetchOperaingUnitsSuccessPayload;
}

export interface IFetchOperaingUnitsFailure {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE;
  error: Error;
}

export interface IFetchOperatingUnitDetailReqPayload {
  tenantId: string;
  _id: string;
  searchParams?: string;
  failureCb: (error: Error) => void;
}

export interface IFetchOperatingUnitDetailReq {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST;
  payload: IFetchOperatingUnitDetailReqPayload;
}

export interface IFetchOperaingUnitDetailSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_SUCCESS;
  payload: IOperatingUnitDetail;
}
export interface IFetchOperaingUnitDetailFail {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_FAILURE;
  error: Error;
}

export interface ISearchOperatingUnitAdminSuccess {
  type: typeof ACTION_TYPES.SEACRH_OPERATING_UNIT_USER_SUCCESS;
  payload: IOperatingUnitAdmin[];
}

export type OperatingUnitActions =
  | IFetchOperaingUnitsRequest
  | IFetchOperaingUnitsSuccess
  | IFetchOperaingUnitsFailure
  | IFetchOperatingUnitDetailReq
  | IFetchOperaingUnitDetailSuccess
  | IFetchOperaingUnitDetailFail
  | ISearchOperatingUnitAdminSuccess;
