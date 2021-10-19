import * as ACTION_TYPES from './actionTypes';

interface IRegion {
  _id: string;
  name: string;
  application_name: string;
  accountscount: number;
  OUcount: number;
  sitecount: number;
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
  phone_number: string;
  country_code: string;
  email: string;
  users: Array<{
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    country_code: string;
    phone_number: string;
    gender: string;
    address: string;
    timezone: string;
  }>;
}

export interface ICreateRegionRequestPayload {
  data: IRegionPayload;
  successCb: () => void;
  failureCb: (error: Error) => void;
}

export interface ICreateRegionFailurePayload {
  error: string;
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
  address: string;
  username: string;
  gender: string;
  country_code: string;
  timezone: {
    _id: string;
    description: string;
  };
}
export interface IRegionDetail {
  _id: string;
  users: IRegionAdmin[];
  name: string;
  country_code: string;
  email: string;
  phone_number: string;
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
  payload: ICreateRegionFailurePayload;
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
  | ISearchRegionAdminSuccess;
