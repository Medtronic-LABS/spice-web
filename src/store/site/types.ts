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
  site: ISiteSummary;
  loading: boolean;
  siteList: ISiteList[];
  siteUserList: ISiteUserList[];
  total: number;
  error: string | null | Error;
  accountList?: ISiteDropdownList[];
  accountDropdownLoading?: boolean;
  countyList?: ISiteCountyList[];
  countyDropdownLoading?: boolean;
  subCountyList?: ISubCountyList[];
  subCountyDropdownLoading?: boolean;
  operatingUnitList?: ISiteDropdownList[];
  operatingUnitDropdownLoading?: boolean;
  cultureList?: ISiteCultureList[];
  cultureListLoading?: boolean;
  loadingMore?: boolean;
  siteDashboardList: ISiteDashboard[];
}

export interface ISiteList {
  _id: string;
  name: string;
  site_type: string;
  tenant_id: string;
  culture: string;
  site_level: string;
  email: string;
  address1: string;
  operating_unit: {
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

  name: string;
}

export interface ISubCountyList {
  _id: string;
  name: string;
}

export interface IFetchCountyDropdownSuccessPayload {
  countyList: ISiteCountyList[];
}

export interface IFetchSubCountyDropdownSuccessPayload {
  subCountyList: ISubCountyList[];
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

export interface IFetchSubCountyDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_REQUEST;
}

export interface IFetchSubCountyDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_SUCCESS;
  payload: IFetchSubCountyDropdownSuccessPayload;
}

export interface IFetchSubCountyDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_FAILURE;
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
  is_added?: boolean;
  is_updated?: boolean;
  role_name?: string | ISelectOption;
  country?: string;
  country_code?: string;
}

export interface ISiteEditUser extends Omit<ISiteUser, 'timezone'> {
  site_id: string;
  timezone: ITimezone;
}
export interface ISiteUserFormValues extends Omit<ISiteUser, 'country'> {
  country: { country_code: string } | string;
}

export interface IOptionsResponse {
  name: string;
  _id: string;
}

export interface ISiteFormValues {
  name: string;
  site_type: ISelectOption;
  email: string;
  account: ISiteDropdownList;
  operating_unit: ISiteDropdownList;
  address_1: string;
  address_2: string;
  county: ISiteCountyList;
  postal_code: string;
  phone_number: string;
  location: string;
  culture: ISiteCultureList;
  address_use: ISelectOption;
  address_type: string[];
  sub_county: ISubCountyList;
  city: { label: string; value: { Latitude: number; Longitude: number } };
  latitude: number;
  longitude: number;
  country: string;
  site_level: ISelectOption;
  tenant_id?: string;
}

export interface ISiteUserCreatePayload extends Omit<IAddUserFormValues, 'timezone' | 'role_name'> {
  timezone: string;
  role_name: string;
}
export interface ICreateSiteFormValues {
  site: ISiteFormValues;
  users: IAddUserFormValues[];
}

export interface ICreateSiteRequestPayload {
  name: string;
  site_type: string;
  email: string;
  account: string;
  operating_unit: string;
  address_1: string;
  address_2: string;
  county: string;
  postal_code: string;
  phone_number: string;
  location: string;
  culture: string;
  address_use: string;
  address_type: string;
  sub_county: string;
  city: string;
  latitude: string;
  longitude: string;
  country: string;
  site_level: string;
  parent_organization_id: string;
  tenant_id: string;
  users: ISiteUserCreatePayload[];
}

export interface ISiteUpdateReqPayload extends Omit<ICreateSiteRequestPayload, 'users' | 'parent_organization_id'> {
  _id: string;
  users?: any[];
}

export interface ISiteSummary {
  name: string;
  site_type: string;
  email: string;
  account: ISiteDropdownList;
  operating_unit: ISiteDropdownList;
  address_1: string;
  address_2: string;
  county: ISiteCountyList;
  postal_code: string;
  phone_number: string;
  location: string;
  culture: ISiteCultureList;
  address_use: string;
  address_type: string;
  sub_county: ISubCountyList;
  city: { label: string; value: { Latitude: number; Longitude: number } };
  country: string;
  site_level: ISelectOption;
  _id: string;
  tenant_id: string;
}

export interface ICreateSiteRequest {
  type: typeof ACTION_TYPES.CREATE_SITE_REQUEST;
  data: ICreateSiteRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ISubCountyRequest {
  type: typeof ACTION_TYPES.CREATE_SITE_REQUEST;
  countyId: string;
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
  successCb?: (data: ISiteSummary) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchSiteSummarySuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_SUMMARY_SUCCESS;
  payload: ISiteSummary;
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
  data: ISiteUpdateReqPayload;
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
  tenant_id: string;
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

export interface IFetchSiteDashboardListRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_REQUEST;
  isLoadMore?: boolean;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchSiteDashboardListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface ISiteDashboard {
  _id: string;
  name: string;
  site_type: string;
  tenant_id: string;
  sub_county: string;
}
export interface IFetchSiteDashboardListSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_SUCCESS;
  payload: IFetchSiteDashboardListSuccessPayload;
}

export interface IFetchSiteDashboardListFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_FAILURE;
  error: Error;
}

export interface IFetchSiteDashboardListSuccessPayload {
  siteDashboardList: ISiteDashboard[];
  total: number;
  isLoadMore?: boolean;
}

export interface IClearSiteList {
  type: typeof ACTION_TYPES.CLEAR_SITE_LIST;
}

export interface IClearSiteUserList {
  type: typeof ACTION_TYPES.CLEAR_SITE_USER_LIST;
}

export interface IClearSiteSummary {
  type: typeof ACTION_TYPES.CLEAR_SITE_SUMMARY;
}

export interface ISetSiteSummary {
  type: typeof ACTION_TYPES.SET_SITE_SUMMARY;
  data?: Partial<ISiteSummary>;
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
  | IFetchSubCountyDropdownRequest
  | IFetchSubCountyDropdownSuccess
  | IFetchSubCountyDropdownFailure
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
  | IDeleteSiteUserFailure
  | IFetchSiteDashboardListRequest
  | IFetchSiteDashboardListSuccess
  | IFetchSiteDashboardListFailure
  | IClearSiteSummary
  | IClearSiteList
  | IClearSiteUserList
  | ISetSiteSummary;
