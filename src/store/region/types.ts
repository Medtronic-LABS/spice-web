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
  error: string | null;
}

export interface IFetchRegionsSuccessPayload {
  regions: IRegion[];
  total: number;
  isLoadMore?: boolean;
}

export interface IFetchRegionsFailurePayload {
  error: string;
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
  payload: IFetchRegionsFailurePayload;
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
  | ICreateRegionFailure;
