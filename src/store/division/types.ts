import * as ACTION_TYPES from './actionTypes';

export interface IDivisionListItem {
  id: number | string;
  name: string;
}

export interface IDivisionState {
  divisionList: IDivisionListItem[];
  total: number;
  loading: boolean;
  error: Error | null;
}

export interface IFetchDivisionListSuccessPayload {
  divisionList: IDivisionListItem[];
  total: number;
}

export interface IFetchDivisionListRequest {
  type: typeof ACTION_TYPES.FETCH_DIVISION_LIST_REQUEST;
  countryId: number;
  successCb?: (payload: IFetchDivisionListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchDivisionListSuccess {
  type: typeof ACTION_TYPES.FETCH_DIVISION_LIST_SUCCESS;
  payload: IFetchDivisionListSuccessPayload;
}

export interface IFetchDivisionListFailure {
  type: typeof ACTION_TYPES.FETCH_DIVISION_LIST_FAILURE;
  error: Error;
}

export interface IClearDivisionList {
  type: typeof ACTION_TYPES.CLEAR_DIVISION_LIST;
}

export type DivisionActions =
  | IFetchDivisionListRequest
  | IFetchDivisionListSuccess
  | IFetchDivisionListFailure
  | IClearDivisionList;
