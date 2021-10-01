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

export type RegionActions =
  | IFetchRegionsRequest
  | IFetchRegionsSuccess
  | IFetchRegionsFailure;
