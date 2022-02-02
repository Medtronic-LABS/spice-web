import * as GROUP_TYPES from './actionTypes';

import {
  IDeleteGroupFailure,
  IDeleteGroupRequest,
  IDeleteGroupSuccess,
  IFetchGroupListFailure,
  IFetchGroupListRequest,
  IFetchGroupListSuccess,
  IFetchGroupListSuccessPayload,
  IClearDropdownValues,
  ICreateGroupFailure,
  ICreateGroupRequest,
  ICreateGroupSuccess,
  IFetchAcccountDropdownFailure,
  IFetchAcccountDropdownRequest,
  IFetchAcccountDropdownSuccess,
  IFetchAcccountDropdownSuccessPayload,
  IFetchGroupDetailFailure,
  IFetchGroupDetailRequest,
  IFetchGroupDetailSuccess,
  IFetchLanguageDropdownFailure,
  IFetchLanguageDropdownRequest,
  IFetchLanguageDropdownSuccess,
  IFetchLanguageDropdownSuccessPayload,
  IFetchOperatingUnitDropdownFailure,
  IFetchOperatingUnitDropdownRequest,
  IFetchOperatingUnitDropdownSuccess,
  IFetchOperatingUnitDropdownSuccessPayload,
  IFetchSiteDropdownFailure,
  IFetchSiteDropdownRequest,
  IFetchSiteDropdownSuccess,
  IFetchSiteDropdownSuccessPayload,
  IUpdateGroupDetailFailure,
  IUpdateGroupDetailRequest,
  IUpdateGroupDetailSuccess,
  IUpdateGroupRequestPayload,
  IClearGroupList
} from './types';

export const fetchGroupListRequest = ({
  data,
  failureCb
}: Omit<IFetchGroupListRequest, 'type'>): IFetchGroupListRequest => ({
  type: GROUP_TYPES.FETCH_GROUP_LIST_REQUEST,
  data,
  failureCb
});

export const fetchGroupListSuccess = (payload: IFetchGroupListSuccessPayload): IFetchGroupListSuccess => ({
  type: GROUP_TYPES.FETCH_GROUP_LIST_SUCCESS,
  payload
});

export const fetchGroupListFailure = (error: Error): IFetchGroupListFailure => ({
  type: GROUP_TYPES.FETCH_GROUP_LIST_FAILURE,
  error
});

export const fetchAccountDropdownRequest = ({ tenantId }: { tenantId: string }): IFetchAcccountDropdownRequest => ({
  type: GROUP_TYPES.FETCH_ACCOUNT_DROPDOWN_REQUEST,
  tenantId
});

export const fetchAccountDropdownSuccess = (
  payload: IFetchAcccountDropdownSuccessPayload
): IFetchAcccountDropdownSuccess => ({
  type: GROUP_TYPES.FETCH_ACCOUNT_DROPDOWN_SUCCESS,
  payload
});

export const fetchAccountDropdownFailure = (error: Error): IFetchAcccountDropdownFailure => ({
  type: GROUP_TYPES.FETCH_ACCOUNT_DROPDOWN_FAILURE,
  error
});

export const fetchOperatingUnitDropdownRequest = ({
  tenantId
}: {
  tenantId: string;
}): IFetchOperatingUnitDropdownRequest => ({
  type: GROUP_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_REQUEST,
  tenantId
});

export const fetchOperatingUnitDropdownSuccess = (
  payload: IFetchOperatingUnitDropdownSuccessPayload
): IFetchOperatingUnitDropdownSuccess => ({
  type: GROUP_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_SUCCESS,
  payload
});

export const fetchOperatingUnitDropdownFailure = (error: Error): IFetchOperatingUnitDropdownFailure => ({
  type: GROUP_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_FAILURE,
  error
});

export const fetchSiteDropdownRequest = ({ tenantId }: { tenantId: string }): IFetchSiteDropdownRequest => ({
  type: GROUP_TYPES.FETCH_SITE_DROPDOWN_REQUEST,
  tenantId
});

export const fetchSiteDropdownSuccess = (payload: IFetchSiteDropdownSuccessPayload): IFetchSiteDropdownSuccess => ({
  type: GROUP_TYPES.FETCH_SITE_DROPDOWN_SUCCESS,
  payload
});

export const fetchSiteDropdownFailure = (error: Error): IFetchSiteDropdownFailure => ({
  type: GROUP_TYPES.FETCH_SITE_DROPDOWN_FAILURE,
  error
});

export const fetchLanguageDropdownRequest = (): IFetchLanguageDropdownRequest => ({
  type: GROUP_TYPES.FETCH_LANGUAGE_DROPDOWN_REQUEST
});

export const fetchLanguageDropdownSuccess = (
  payload: IFetchLanguageDropdownSuccessPayload
): IFetchLanguageDropdownSuccess => ({
  type: GROUP_TYPES.FETCH_LANGUAGE_DROPDOWN_SUCCESS,
  payload
});

export const fetchLanguageDropdownFailure = (error: Error): IFetchLanguageDropdownFailure => ({
  type: GROUP_TYPES.FETCH_LANGUAGE_DROPDOWN_FAILURE,
  error
});

export const clearDropdownValues = (): IClearDropdownValues => ({
  type: GROUP_TYPES.CLEAR_DROPDOWN_VALUES
});

export const createGroupRequest = ({
  failureCb,
  successCb,
  data
}: Omit<ICreateGroupRequest, 'type'>): ICreateGroupRequest => ({
  type: GROUP_TYPES.CREATE_GROUP_REQUEST,
  data,
  successCb,
  failureCb
});
export const deleteGroup = ({
  data,
  successCb,
  failureCb
}: Omit<IDeleteGroupRequest, 'type'>): IDeleteGroupRequest => ({
  type: GROUP_TYPES.DELETE_GROUP_REQUEST,
  data,
  successCb,
  failureCb
});

export const createGroupSuccess = (): ICreateGroupSuccess => ({
  type: GROUP_TYPES.CREATE_GROUP_SUCCESS
});

export const createGroupFailure = (error: Error): ICreateGroupFailure => ({
  type: GROUP_TYPES.CREATE_GROUP_FAILURE,
  error
});

export const deleteGroupSuccess = (): IDeleteGroupSuccess => ({
  type: GROUP_TYPES.DELETE_GROUP_SUCCESS
});

export const deleteGroupFail = (error: Error): IDeleteGroupFailure => ({
  type: GROUP_TYPES.DELETE_GROUP_FAILURE,
  error
});

export const fetchGroupDetailRequest = ({
  failureCb,
  successCb,
  data
}: Omit<IFetchGroupDetailRequest, 'type'>): IFetchGroupDetailRequest => ({
  type: GROUP_TYPES.FETCH_GROUP_DETAIL_REQUEST,
  data,
  successCb,
  failureCb
});

export const fetchGroupDetailSuccess = (groupDetails: IUpdateGroupRequestPayload): IFetchGroupDetailSuccess => ({
  type: GROUP_TYPES.FETCH_GROUP_DETAIL_SUCCESS,
  groupDetails
});

export const fetchGroupDetailFailure = (error: Error): IFetchGroupDetailFailure => ({
  type: GROUP_TYPES.FETCH_GROUP_DETAIL_FAILURE,
  error
});

export const updateGroupDetailRequest = ({
  failureCb,
  successCb,
  data
}: Omit<IUpdateGroupDetailRequest, 'type'>): IUpdateGroupDetailRequest => ({
  type: GROUP_TYPES.UPDATE_GROUP_DETAIL_REQUEST,
  data,
  successCb,
  failureCb
});

export const updateGroupDetailSuccess = (): IUpdateGroupDetailSuccess => ({
  type: GROUP_TYPES.UPDATE_GROUP_DETAIL_SUCCESS
});

export const updateGroupDetailFailure = (error: Error): IUpdateGroupDetailFailure => ({
  type: GROUP_TYPES.UPDATE_GROUP_DETAIL_FAILURE,
  error
});

export const clearGroupList = (): IClearGroupList => ({
  type: GROUP_TYPES.CLEAR_GROUP_LIST
});
