import * as GROUP_TYPES from './actionTypes';

import {
  IFetchGroupListFailure,
  IFetchGroupListPayload,
  IFetchGroupListRequest,
  IFetchGroupListSuccess,
  IFetchGroupListSuccessPayload
} from './types';

export const fetchGroupListRequest = ({ data, failureCb }: IFetchGroupListPayload): IFetchGroupListRequest => ({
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
