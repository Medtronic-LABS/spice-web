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
  IFetchGroupDetailFailure,
  IFetchGroupDetailRequest,
  IFetchGroupDetailSuccess,
  IFetchLanguageDropdownFailure,
  IFetchLanguageDropdownRequest,
  IFetchLanguageDropdownSuccess,
  IFetchLanguageDropdownSuccessPayload,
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
