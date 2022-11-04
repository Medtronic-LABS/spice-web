import { ITimezone } from '../user/types';
import * as ACTION_TYPES from './actionTypes';

interface IRegion {
  _id: string;
  name: string;
  application_name: string;
  accountscount: number;
  OUcount: number;
  sitecount: number;
  form_data_id: string;
}

export interface IRegionState {
  loading: boolean;
  loadingMore: boolean;
  regions: IRegion[];
  total: number;
  error: string | null | Error;
  detail: IRegionDetail;
}

export interface IFetchRegionsSuccessPayload {
  regions: IRegion[];
  total: number;
  isLoadMore?: boolean;
}

export interface IRegionPayload {
  name: string;
  country_code: string;
  unit_measurement: string;
  users: Array<{
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    phone_number: string;
    gender: string;
    timezone: string;
  }>;
}

export interface ICreateRegionRequestPayload {
  data: IRegionPayload;
  successCb: () => void;
  failureCb: (error: Error) => void;
}

export interface IFetchRegionsRequest {
  type: typeof ACTION_TYPES.FETCH_REGIONS_REQUEST;
  isLoadMore?: boolean;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchRegionsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchRegionsSuccess {
  type: typeof ACTION_TYPES.FETCH_REGIONS_SUCCESS;
  payload: IFetchRegionsSuccessPayload;
}

export interface IFetchRegionsFailure {
  type: typeof ACTION_TYPES.FETCH_REGIONS_FAILURE;
  error: Error;
}

export interface IFetchRegionDetailReqPayload {
  tenantId: string;
  _id: string;
  searchParams?: string;
  failureCb: (error: Error) => void;
}
export interface IFetchRegionDetailReq {
  type: typeof ACTION_TYPES.FETCH_REGION_DETAIL_REQUEST;
  payload: IFetchRegionDetailReqPayload;
}

export interface IRegionAdmin {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: number;
  username: string;
  gender: string;
  country_code: string;
  timezone: ITimezone;
  country?: string;
  tenant_id?: string;
}

export interface IRegionAdminAddPayload extends Omit<IRegionAdmin, 'timezone'> {
  timezone: string;
}

export interface IRegionDetail {
  _id: string;
  users: IRegionAdmin[];
  name: string;
  country_code: string;
  unit_measurement: string;
  tenant_id: string;
}

export interface IRegionInfo {
  _id: string;
  name: string;
  country_code: string;
  unit_measurement: string;
}

export interface IFetchRegionDetailFailurePayload {
  error: string;
}

export interface IFetchRegionDetailSuccess {
  type: typeof ACTION_TYPES.FETCH_REGION_DETAIL_SUCCESS;
  payload: IRegionDetail;
}

export interface IFetchRegionDetailFail {
  type: typeof ACTION_TYPES.FETCH_REGION_DETAIL_FAILURE;
  error: Error;
}

export interface IClearRegionDetail {
  type: typeof ACTION_TYPES.CLEAR_REGION_DETAIL;
}

export interface ISearchRegionAdminSuccess {
  type: typeof ACTION_TYPES.SEACRH_REGION_USER_SUCCESS;
  payload: IRegionAdmin[];
}

export interface ICreateRegionRequest {
  type: typeof ACTION_TYPES.CREATE_REGION_REQUEST;
  data: any;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateRegionSuccess {
  type: typeof ACTION_TYPES.CREATE_REGION_SUCCESS;
}

export interface ICreateRegionFailure {
  type: typeof ACTION_TYPES.CREATE_REGION_FAILURE;
  error: Error;
}

export interface IUpdateRegionReq {
  type: typeof ACTION_TYPES.UPDATE_REGION_DETAIL_REQUEST;
  data: IRegionInfo;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateRegionSuccess {
  type: typeof ACTION_TYPES.UPDATE_REGION_DETAIL_SUCCESS;
  data: IRegionInfo;
}

export interface IUpdateRegionFailure {
  type: typeof ACTION_TYPES.UPDATE_REGION_DETAIL_FAIL;
  error: Error;
}

export interface ICreateRegionAdminReq {
  type: typeof ACTION_TYPES.CREATE_REGION_ADMIN_REQUEST;
  data: IRegionAdminAddPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateRegionAdminSuccess {
  type: typeof ACTION_TYPES.CREATE_REGION_ADMIN_SUCCESS;
}

export interface ICreateRegionAdminFail {
  type: typeof ACTION_TYPES.CREATE_REGION_ADMIN_FAIL;
  error: Error;
}

export interface IUpdateRegionAdminReq {
  type: typeof ACTION_TYPES.UPDATE_REGION_ADMIN_REQUEST;
  data: IRegionAdminAddPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateRegionAdminSuccess {
  type: typeof ACTION_TYPES.UPDATE_REGION_ADMIN_SUCCESS;
}

export interface IUpdateRegionAdminFail {
  type: typeof ACTION_TYPES.UPDATE_REGION_ADMIN_FAIL;
  error: Error;
}

export interface IDeleteRegionAdminPayload {
  _id: string;
  tenant_id: string;
}
export interface IDeleteRegionAdminReq {
  type: typeof ACTION_TYPES.DELETE_REGION_ADMIN_REQUEST;
  data: IDeleteRegionAdminPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteRegionAdminSuccess {
  type: typeof ACTION_TYPES.DELETE_REGION_ADMIN_SUCCESS;
}

export interface IDeleteRegionAdminFail {
  type: typeof ACTION_TYPES.DELETE_REGION_ADMIN_FAIL;
  error: Error;
}

export interface IDeactivateReqPayload {
  data: { tenant_id: string };
  successCb: () => void;
  failureCb: (e: Error) => void;
}

export interface IDeactivateRegionReq {
  type: typeof ACTION_TYPES.DEACTIVATE_REGION_REQUEST;
  payload: IDeactivateReqPayload;
}

export interface IDeactivateRegionSuccess {
  type: typeof ACTION_TYPES.DEACTIVATE_REGION_SUCCESS;
}

export interface IDeactivateRegionFail {
  type: typeof ACTION_TYPES.DEACTIVATE_REGION_FAIL;
  error: Error;
}

export interface ISetRegionDetails {
  type: typeof ACTION_TYPES.SET_REGION_DETAILS;
  data?: Partial<IRegionDetail>;
}

export interface IGetRegionTenantIdReqPayload {
  countryId: string;
  failureCb: (e: Error) => void;
}

export interface IGetRegionTenantIdReq {
  type: typeof ACTION_TYPES.GET_REGION_TENANT_ID_REQUEST;
  payload: IGetRegionTenantIdReqPayload;
}

export interface IGetRegionTenantIdSuccess {
  type: typeof ACTION_TYPES.GET_REGION_TENANT_ID_SUCCESS;
  tenantId: string;
}

export interface IGetRegionTenantIdFail {
  type: typeof ACTION_TYPES.GET_REGION_TENANT_ID_FAIL;
  error: Error;
}

export type RegionActions =
  | IFetchRegionsRequest
  | IFetchRegionsSuccess
  | IFetchRegionsFailure
  | ICreateRegionRequest
  | ICreateRegionSuccess
  | ICreateRegionFailure
  | IFetchRegionDetailReq
  | IFetchRegionDetailSuccess
  | IFetchRegionDetailFail
  | ISearchRegionAdminSuccess
  | IUpdateRegionReq
  | IUpdateRegionSuccess
  | IUpdateRegionFailure
  | ICreateRegionAdminReq
  | ICreateRegionAdminSuccess
  | ICreateRegionAdminFail
  | IUpdateRegionAdminReq
  | IUpdateRegionAdminSuccess
  | IUpdateRegionAdminFail
  | IDeleteRegionAdminReq
  | IDeleteRegionAdminSuccess
  | IDeleteRegionAdminFail
  | IDeactivateRegionReq
  | IDeactivateRegionSuccess
  | IDeactivateRegionFail
  | ISetRegionDetails
  | IClearRegionDetail
  | IGetRegionTenantIdReq
  | IGetRegionTenantIdSuccess
  | IGetRegionTenantIdFail;
