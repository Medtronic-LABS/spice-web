import { ISelectOption } from '../../components/formFields/SelectInput';
import { IAddUserFormValues } from '../../containers/createSite/CreateSite';
import { ITimezone } from '../user/types';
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
  siteUserList: ISiteUserList[];
  total: number;
  error: string | null | Error;
  accountList?: ISiteDropdownList[];
  accountDropdownLoading?: boolean;
  countyList?: ISiteCountyList[];
  countyDropdownLoading?: boolean;
  operatingUnitList?: ISiteDropdownList[];
  operatingUnitDropdownLoading?: boolean;
  cultureList?: ISiteCultureList[];
  cultureListLoading?: boolean;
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

export interface ISiteCultureList {
  _id: string;
  name: string;
  is_deleted: boolean;
  code: string;
}

export interface IFetchCultureDropdownSuccessPayload {
  total: number;
  cultureList: ISiteCultureList[];
  limit: number | null;
  skip: number;
}
export interface IFetchCultureDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_CULTURE_DROPDOWN_REQUEST;
}

export interface IFetchCultureDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_CULTURE_DROPDOWN_SUCCESS;
  payload: IFetchCultureDropdownSuccessPayload;
}

export interface IFetchCultureDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_CULTURE_DROPDOWN_FAILURE;
  error: Error;
}

export interface ISiteUser {
  _id?: string;
  first_name: string;
  last_name: string;
  username?: string;
  email: string;
  gender: string;
  phone_number: string;
  timezone: string;
  address: string;
  is_added?: boolean;
  is_updated?: boolean;
  company_name?: string;
  role_name?: string | ISelectOption;
}

export interface ISiteEditUser extends Omit<ISiteUser, 'timezone'> {
  site_id: string;
  timezone: ITimezone;
}

export interface IOptionsResponse {
  name: string;
  _id: string;
}
export interface ISiteSkeleton {
  name: string;
  site_type: string | ISelectOption;
  email: string;
  address_1: string;
  address_2: string;
  city: string;
  postal_code: number;
  location: string;
  parent_organization_id: string;
}

export interface ISiteDetailsPayload extends ISiteSkeleton {
  county: string;
  accounts: string;
  operatingunit: string;
}
export interface ISitePayload extends ISiteDetailsPayload {
  tenant_id: string;
  culture: string;
  users: ISiteUser[];
}

export interface ISiteSummaryPayload extends ISiteSkeleton {
  _id: string;
  tenant_id: string;
  county: IOptionsResponse;
  accounts: IOptionsResponse;
  operatingunit: IOptionsResponse;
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
  successCb?: (data: ISiteSummaryPayload) => void;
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

export interface ISiteUserPayLoad {
  _id: string;
  tenant_id: string;
  user: ISiteUser;
}
export interface ICreateSiteUserRequest {
  type: typeof ACTION_TYPES.CREATE_SITE_USER_REQUEST;
  data: ISiteUserPayLoad;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateSiteUserSuccess {
  type: typeof ACTION_TYPES.CREATE_SITE_USER_SUCCESS;
}

export interface ICreateSiteUserFailure {
  type: typeof ACTION_TYPES.CREATE_SITE_USER_FAILURE;
  error: Error;
}

export interface IUpdateSiteDetailsRequest {
  type: typeof ACTION_TYPES.UPDATE_SITE_DETAILS_REQUEST;
  data: ISiteDetailsPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateSiteDetailsSuccess {
  type: typeof ACTION_TYPES.UPDATE_SITE_DETAILS_SUCCESS;
}

export interface IUpdateSiteDetailsFailure {
  type: typeof ACTION_TYPES.UPDATE_SITE_DETAILS_FAILURE;
  error: Error;
}

export interface IUpdateSiteUserRequest {
  type: typeof ACTION_TYPES.UPDATE_SITE_USER_REQUEST;
  data: ISiteUserPayLoad;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateSiteUserSuccess {
  type: typeof ACTION_TYPES.UPDATE_SITE_USER_SUCCESS;
}

export interface IUpdateSiteUserFailure {
  type: typeof ACTION_TYPES.UPDATE_SITE_USER_FAILURE;
  error: Error;
}

export interface IFetchSiteSummaryUsersRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_REQUEST;
  tenantId: string;
  searchParams?: string;
  limit?: number | null;
  skip?: number;
  successCb?: (data: ISiteUser[], total: number) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteSummaryUsersSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_SUCCESS;
  payload: ISiteUser[];
}

export interface IFetchSiteSummaryUsersFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_USERS_FAILURE;
  error: Error;
}

export interface ISiteUserList {
  _id: string;
  first_name: string;
  last_name: string;
  tenant_id: string;
  email: string;
  username: string;
  gender: string;
  phone_number: string;
  model_org_Name: string;
  model_org_id: string;
  address: string;
}

export interface IEditUserFormValues extends IAddUserFormValues {
  site_id: string;
  tenant_id: string;
}

export interface IFetchSiteUserListSuccessPayload {
  total: number;
  siteUsers: ISiteUserList[];
  limit: number | null;
}

export interface IFetchSiteUserListRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_USER_LIST_REQUEST;
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteUserListSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_USER_LIST_SUCCESS;
  payload: IFetchSiteUserListSuccessPayload;
}

export interface IFetchSiteUserListFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_USER_LIST_FAILURE;
  error: Error;
}

export interface IDeleteUserSuccessPayload {
  _id: string;
  user: { _id: string; first_name: string; last_name: string; username: string; is_removed: boolean };
}

export interface IDeleteSiteUserRequest {
  type: typeof ACTION_TYPES.DELETE_SITE_USER_REQUEST;
  data: IDeleteUserSuccessPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteSiteUserSuccess {
  type: typeof ACTION_TYPES.DELETE_SITE_USER_SUCCESS;
}

export interface IDeleteSiteUserFailure {
  type: typeof ACTION_TYPES.DELETE_SITE_USER_FAILURE;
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
  | IFetchSiteSummaryUsersFailure
  | ICreateSiteUserRequest
  | ICreateSiteUserSuccess
  | ICreateSiteUserFailure
  | IUpdateSiteDetailsRequest
  | IUpdateSiteDetailsSuccess
  | IUpdateSiteDetailsFailure
  | IUpdateSiteUserRequest
  | IUpdateSiteUserSuccess
  | IUpdateSiteUserFailure
  | IFetchCultureDropdownRequest
  | IFetchCultureDropdownSuccess
  | IFetchCultureDropdownFailure
  | IFetchSiteUserListRequest
  | IFetchSiteUserListSuccess
  | IFetchSiteUserListFailure
  | IDeleteSiteUserRequest
  | IDeleteSiteUserSuccess
  | IDeleteSiteUserFailure;
