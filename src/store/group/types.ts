import * as ACTION_TYPES from './actionTypes';
import { ISelectOption } from '../../components/formFields/SelectInput';
import { IList } from '../medication/types';

export interface IFetchGroupListSuccessPayload {
  total: number;
  groups: IGroupList[];
  limit: number | null;
}

export interface IFetchGroupListRequest {
  type: typeof ACTION_TYPES.FETCH_GROUP_LIST_REQUEST;
  data: IFetchPayload;
  failureCb?: (error: Error) => void;
}

export interface IFetchPayload {
  country?: string | undefined;
  account?: string | undefined;
  operating_unit?: string | undefined;
  site?: string | undefined;
  skip: number;
  limit: number | null;
  search?: string;
}

export interface IFetchGroupListSuccess {
  type: typeof ACTION_TYPES.FETCH_GROUP_LIST_SUCCESS;
  payload: IFetchGroupListSuccessPayload;
}

export interface IFetchGroupListFailure {
  type: typeof ACTION_TYPES.FETCH_GROUP_LIST_FAILURE;
  error: Error;
}

export interface IGroupDropdownList {
  _id: string;
  name: string;
  email: string;
  tenant_id: string;
}

export interface ICreateGroupFormValues {
  group: ICreateGroupValues;
}

export interface IUpdateGroupFormValues {
  group: IUpdateGroupValues;
}

export interface IGroupLanguageList {
  _id: string;
  name: string;
  is_deleted: boolean;
  code: string;
}

export interface ICreateGroupValues {
  name: string;
  type: ISelectOption;
  account: IGroupDropdownList;
  operating_unit: IGroupDropdownList;
  site: IGroupDropdownList;
  location: string;
  primary_language: IGroupLanguageList;
  primary_disease: ISelectOption;
  tenant_id?: string;
}

export interface IUpdateGroupValues extends ICreateGroupValues {
  is_active: boolean;
}

export interface ICreateGroupRequestPayload {
  name: string;
  type?: string;
  location?: string;
  primary_language?: IList;
  primary_disease?: string;
  country: string | IList;
  account: string | IList;
  operating_unit: string | IList;
  site: string | IList;
  tenant_id: string;
}

export interface IUpdateGroupRequestPayload extends ICreateGroupRequestPayload {
  is_active: boolean;
}

export interface IGroupState {
  loading: boolean;
  groupList: IGroupList[];
  total: number;
  group?: ICreateGroupRequestPayload;
  accountList?: IGroupDropdownList[];
  accountDropdownLoading?: boolean;
  operatingUnitList?: IGroupDropdownList[];
  operatingUnitDropdownLoading?: boolean;
  siteList?: IGroupDropdownList[];
  siteDropdownLoading?: boolean;
  languageList: IGroupLanguageList[];
  languageDropdownLoading: boolean;
  cultureListLoading?: boolean;
  error: string | null | Error;
}

export interface IGroupList {
  _id: string;
  name: string;
  tenant_id: string;
  site: string;
  is_active: boolean;
  created_at: string;
}

export interface IFetchAcccountDropdownSuccessPayload {
  total: number;
  accountList: IGroupDropdownList[];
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
  operatingUnitList: IGroupDropdownList[];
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

export interface IFetchSiteDropdownSuccessPayload {
  total: number;
  siteList: IGroupDropdownList[];
  limit: number | null;
}

export interface IFetchSiteDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_SITE_DROPDOWN_REQUEST;
  tenantId: string;
}

export interface IFetchSiteDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_SITE_DROPDOWN_SUCCESS;
  payload: IFetchSiteDropdownSuccessPayload;
}

export interface IFetchSiteDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_SITE_DROPDOWN_FAILURE;
  error: Error;
}

export interface IFetchLanguageDropdownSuccessPayload {
  total: number;
  languageList: IGroupLanguageList[];
  limit: number | null;
}

export interface IFetchLanguageDropdownRequest {
  type: typeof ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_REQUEST;
}

export interface IFetchLanguageDropdownSuccess {
  type: typeof ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_SUCCESS;
  payload: IFetchLanguageDropdownSuccessPayload;
}

export interface IFetchLanguageDropdownFailure {
  type: typeof ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_FAILURE;
  error: Error;
}

export interface IClearDropdownValues {
  type: typeof ACTION_TYPES.CLEAR_DROPDOWN_VALUES;
}

export interface ICreateGroupRequest {
  type: typeof ACTION_TYPES.CREATE_GROUP_REQUEST;
  data: ICreateGroupRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateGroupSuccess {
  type: typeof ACTION_TYPES.CREATE_GROUP_SUCCESS;
}

export interface ICreateGroupFailure {
  type: typeof ACTION_TYPES.CREATE_GROUP_FAILURE;
  error: Error;
}

export interface IDeleteGroupRequestPayload {
  _id: string;
  tenant_id: string;
}

export interface IDeleteGroupRequest {
  type: typeof ACTION_TYPES.DELETE_GROUP_REQUEST;
  data: IDeleteGroupRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchGroupDetailPayload {
  _id: string;
  tenant_id?: string;
}

export interface IFetchGroupDetailRequest {
  type: typeof ACTION_TYPES.FETCH_GROUP_DETAIL_REQUEST;
  data: IFetchGroupDetailPayload;
  successCb?: (groupDetails: IUpdateGroupRequestPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchGroupDetailSuccess {
  type: typeof ACTION_TYPES.FETCH_GROUP_DETAIL_SUCCESS;
  groupDetails: IUpdateGroupRequestPayload;
}

export interface IFetchGroupDetailFailure {
  type: typeof ACTION_TYPES.FETCH_GROUP_DETAIL_FAILURE;
  error: Error;
}

export interface IUpdateGroupDetailRequest {
  type: typeof ACTION_TYPES.UPDATE_GROUP_DETAIL_REQUEST;
  data: IUpdateGroupRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteGroupSuccess {
  type: typeof ACTION_TYPES.DELETE_GROUP_SUCCESS;
}

export interface IDeleteGroupFailure {
  type: typeof ACTION_TYPES.DELETE_GROUP_FAILURE;
  error: Error;
}
export interface IUpdateGroupDetailSuccess {
  type: typeof ACTION_TYPES.UPDATE_GROUP_DETAIL_SUCCESS;
}

export interface IUpdateGroupDetailFailure {
  type: typeof ACTION_TYPES.UPDATE_GROUP_DETAIL_FAILURE;
  error: Error;
}

export interface IClearGroupList {
  type: typeof ACTION_TYPES.CLEAR_GROUP_LIST;
}

export type GroupActions =
  | IFetchGroupListRequest
  | IFetchGroupListSuccess
  | IFetchGroupListFailure
  | ICreateGroupRequest
  | ICreateGroupSuccess
  | ICreateGroupFailure
  | IFetchAcccountDropdownRequest
  | IFetchAcccountDropdownSuccess
  | IFetchAcccountDropdownFailure
  | IFetchOperatingUnitDropdownRequest
  | IFetchOperatingUnitDropdownSuccess
  | IFetchOperatingUnitDropdownFailure
  | IFetchSiteDropdownRequest
  | IFetchSiteDropdownSuccess
  | IFetchSiteDropdownFailure
  | IFetchLanguageDropdownRequest
  | IFetchLanguageDropdownSuccess
  | IFetchLanguageDropdownFailure
  | IClearDropdownValues
  | IFetchGroupListRequest
  | IFetchGroupListSuccess
  | IFetchGroupListFailure
  | IFetchGroupDetailRequest
  | IFetchGroupDetailSuccess
  | IFetchGroupDetailFailure
  | IUpdateGroupDetailRequest
  | IUpdateGroupDetailSuccess
  | IUpdateGroupDetailFailure
  | IClearGroupList;
