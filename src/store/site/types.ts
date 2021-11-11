import * as ACTION_TYPES from './actionTypes';

export interface ISite {
  name: string;
  _id: string;
  tenant_id: string;
}

export interface ISiteState {
  site?: ISite;
  loading: boolean;
  siteList: ISiteList[];
  total: number;
  error: string | null | Error;
}

export interface ISiteList {
  _id: string;
  name: string;
  site_type: string;
  tenant_id: string;
  email: string;
  address1: string;
  operatingunit: {
    name: string;
    _id: string;
  };
}

export interface ISiteListState {
  loading: boolean;
  siteList: ISiteList[];
  total: number;
  error: string | null | Error;
}

export interface IFetchSiteListSuccessPayload {
  total: number;
  sites: ISiteList[];
  limit: number | null;
}

export interface IFetchSiteListRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_LIST_REQUEST;
  isLoadMore?: boolean;
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchSiteListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteListSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_LIST_SUCCESS;
  payload: IFetchSiteListSuccessPayload;
}

export interface IFetchSiteListFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_LIST_FAILURE;
  error: Error;
}

export type SiteActions = IFetchSiteListRequest | IFetchSiteListSuccess | IFetchSiteListFailure;
