import * as ACTION_TYPES from './actionTypes';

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
  operatingunit?: string | undefined;
  site?: string | undefined;
  skip: number;
  limit: number | null;
  search?: string;
}

export interface IFetchGroupListPayload {
  isLoadMore?: boolean;
  data: IFetchPayload;
  failureCb?: (error: Error) => void;
}

export interface IFetchGroupListSuccess {
  type: typeof ACTION_TYPES.FETCH_GROUP_LIST_SUCCESS;
  payload: IFetchGroupListSuccessPayload;
}

export interface IFetchGroupListFailure {
  type: typeof ACTION_TYPES.FETCH_GROUP_LIST_FAILURE;
  error: Error;
}

export interface IGroupState {
  loading: boolean;
  groupList: IGroupList[];
  total: number;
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

export interface IQuery {
  country?: string | undefined;
  account?: string | undefined;
  operatingunit?: string | undefined;
  site?: string | undefined;
}

export type GroupActions = IFetchGroupListRequest | IFetchGroupListSuccess | IFetchGroupListFailure;
