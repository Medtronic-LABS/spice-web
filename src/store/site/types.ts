import * as ACTION_TYPES from './actionTypes';

export interface ISite {
  name: string;
  _id: string;
  tenant_id: string;
}

export interface ISiteState {
  site?: ISiteSummaryPayload;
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
  username?: string;
  email: string;
  gender: string;
  phone_number: string;
  timezone: string;
  address: string;
  is_added?: boolean;
  company_name?: string;
}

export interface ISiteUserRequest extends ISiteUser {
  role_name: string;
}

export interface ISiteUserFetch extends ISiteUser {
  role_name: string[];
}
export interface INameId {
  name: string;
  _id: string;
}
export interface ISiteSkeleton {
  name: string;
  site_type: string;
  email: string;
  address_1: string;
  address_2: string;
  city: string;
  postal_code: number;
  location: string;
  parent_organization_id: string;
}
export interface ISitePayload extends ISiteSkeleton {
  county: string;
  accounts: string;
  operatingunit: string;
  users: ISiteUserRequest[];
}

export interface ISiteSummaryPayload extends ISiteSkeleton {
  _id: string;
  tenant_id: string;
  county: INameId;
  accounts: INameId;
  operatingunit: INameId;
  users: string[];
}

export interface ICreateSiteRequest {
  type: typeof ACTION_TYPES.CREATE_SITE_REQUEST;
  data: ISitePayload;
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

export interface IFetchSiteSummaryRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_SUMMARY_REQUEST;
  tenantId: string;
  id: string;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteSummarySuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_SUMMARY_SUCCESS;
  payload: ISiteSummaryPayload;
}

export interface IFetchSiteSummaryFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_SUMMARY_FAILURE;
  error: Error;
}

export interface IFetchSiteSummaryUsersRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_REQUEST;
  tenantId: string;
  searchParams?: string;
  limit?: number | null;
  skip?: number;
  successCb?: (data: ISiteUserFetch[], total: number) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteSummaryUsersSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_SUCCESS;
  payload: ISiteUserFetch[];
}

export interface IFetchSiteSummaryUsersFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_FAILURE;
  error: Error;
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
  | IClearDropdownValues
  | IFetchSiteSummaryRequest
  | IFetchSiteSummarySuccess
  | IFetchSiteSummaryFailure
  | IFetchSiteSummaryUsersRequest
  | IFetchSiteSummaryUsersSuccess
  | IFetchSiteSummaryUsersFailure;
