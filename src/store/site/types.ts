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
  accountList?: ISiteDropdownList[];
  accountDropdownLoading?: boolean;
  countyList?: ISiteCountyList[];
  countyDropdownLoading?: boolean;
  operatingUnitList?: ISiteDropdownList[];
  operatingUnitDropdownLoading?: boolean;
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
export interface ISiteDropdownList {
  _id: string;
  name: string;
  email: string;
  tenant_id: string;
}

export interface IFetchAcccountDropdownSuccessPayload {
  total: number;
  accountList: ISiteDropdownList[];
  limit: number | null;
}

export interface IFetchAcccountDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_REQUEST;
  tenantId: string;
}

export interface IFetchAcccountDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_SUCCESS;
  payload: IFetchAcccountDropdownSuccessPayload;
}

export interface IFetchAcccountDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_FAILURE;
  error: Error;
}

export interface IFetchOperatingUnitDropdownSuccessPayload {
  total: number;
  operatingUnitList: ISiteDropdownList[];
  limit: number | null;
}

export interface IFetchOperatingUnitDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_REQUEST;
  tenantId: string;
}

export interface IFetchOperatingUnitDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_SUCCESS;
  payload: IFetchOperatingUnitDropdownSuccessPayload;
}

export interface IFetchOperatingUnitDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_FAILURE;
  error: Error;
}

export interface ISiteCountyList {
  _id: string;
  is_deleted: boolean;
  core_type: string;
  name: string;
  abbreviation: string;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  virtualId: number;
  version: number;
}

export interface IFetchCountyDropdownSuccessPayload {
  total: number;
  countyList: ISiteCountyList[];
  limit: number | null;
  skip: number;
}

export interface IFetchCountyDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_COUNTY_DROPDOWN_REQUEST;
}

export interface IFetchCountyDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_COUNTY_DROPDOWN_SUCCESS;
  payload: IFetchCountyDropdownSuccessPayload;
}

export interface IFetchCountyDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_COUNTY_DROPDOWN_FAILURE;
  error: Error;
}

export interface ISiteUser {
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
  phone_number: string;
  timezone: string;
  address: string;
  role: string;
}
export interface ICreateSitePayload {
  name: string;
  site_type: string;
  email: string;
  account: string;
  county: string;
  operatingunit: string;
  address_1: string;
  address_2: string;
  operating_city: string;
  pincode: string;
  location: string;
  parent_organization_id: string;
  users: ISiteUser[];
}

export interface ICreateSiteRequest {
  type: typeof ACTION_TYPES.CREATE_SITE_REQUEST;
  data: ICreateSitePayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateSiteSuccess {
  type: typeof ACTION_TYPES.CREATE_SITE_SUCCESS;
}

export interface ICreateSiteFailure {
  type: typeof ACTION_TYPES.CREATE_SITE_FAILURE;
  error: Error;
}

export interface IClearDropdownValues {
  type: typeof ACTION_TYPES.CLEAR_DROPDOWN_VALUES;
}

export type SiteActions =
  | IFetchSiteListRequest
  | IFetchSiteListSuccess
  | IFetchSiteListFailure
  | IFetchAcccountDropdownRequest
  | IFetchAcccountDropdownSuccess
  | IFetchAcccountDropdownFailure
  | IFetchOperatingUnitDropdownRequest
  | IFetchOperatingUnitDropdownSuccess
  | IFetchOperatingUnitDropdownFailure
  | IFetchCountyDropdownRequest
  | IFetchCountyDropdownSuccess
  | IFetchCountyDropdownFailure
  | ICreateSiteRequest
  | ICreateSiteSuccess
  | ICreateSiteFailure
  | IClearDropdownValues;
