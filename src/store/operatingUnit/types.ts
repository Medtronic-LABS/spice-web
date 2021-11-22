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
  accounts: { name: string };
}

export interface IOperatingUnitState {
  operatingUnit?: IOperatingUnit;
  operatingUnitList: IOperatingUnitList[];
  listTotal: number;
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
  manager_phone_number?: string;
  manager_name?: string;
  address: string;
  pincode: string;
  accounts: { _id: string; name: string };
  county: { _id: string; name: string };
}

export interface IFetchOUDashboardListSuccessPayload {
  operatingUnitDashboardList: IOperatingUnitSummary[];
  total: number;
  isLoadMore?: boolean;
}

export interface IOperatingUnitFormData {
  name: string;
  email: string;
  address: string;
  manager_name: string;
  manager_phone_number: string;
  accounts: string;
  parent_organization_id: string;
  tenant_id: string;
  county: string;
  users: Array<{
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    timezone: string;
    address: string;
    gender: string;
  }>;
}

export interface ICreateOperatingUnitRequestPayload {
  payload: IOperatingUnitFormData;
  successCb?: () => void;
  failureCb?: (e: Error) => void;
}

export interface IFetchOUDashboardListRequest {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_REQUEST;
  isLoadMore?: boolean;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchOUDashboardListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchOUDashboardListSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_SUCCESS;
  payload: IFetchOUDashboardListSuccessPayload;
}

export interface IFetchOUDashboardListFailure {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_FAILURE;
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

export interface IFetchOperatingUnitListSuccessPayload {
  operatingUnitList: IOperatingUnitList[];
  total: number;
}

export interface IFetchOperatingUnitListRequest {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST;
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  failureCb?: (error: Error) => void;
}

export interface IFetchOperatingUnitListSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS;
  payload: IFetchOperatingUnitListSuccessPayload;
}

export interface IFetchOperatingUnitListFailure {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE;
  error: Error;
}

export interface ICreateOperatingUnitRequest {
  type: typeof ACTION_TYPES.CREATE_OPERATING_UNIT_REQUEST;
  payload: IOperatingUnitFormData;
  successCb?: () => void;
  failureCb?: (e: Error) => void;
}

export interface ICreateOperatingUnitSuccess {
  type: typeof ACTION_TYPES.CREATE_OPERATING_UNIT_SUCCESS;
}

export interface ICreateOperatingUnitFailure {
  type: typeof ACTION_TYPES.CREATE_OPERATING_UNIT_FAILURE;
}

export type OperatingUnitActions =
  | IFetchOUDashboardListRequest
  | IFetchOUDashboardListSuccess
  | IFetchOUDashboardListFailure
  | IFetchOperatingUnitDetailReq
  | IFetchOperaingUnitDetailSuccess
  | IFetchOperaingUnitDetailFail
  | ISearchOperatingUnitAdminSuccess
  | IFetchOperatingUnitListRequest
  | IFetchOperatingUnitListSuccess
  | IFetchOperatingUnitListFailure
  | ICreateOperatingUnitRequest
  | ICreateOperatingUnitSuccess
  | ICreateOperatingUnitFailure;
