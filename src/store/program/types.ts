import * as ACTION_TYPES from './actionTypes';

export interface IProgramState {
  loading: boolean;
  total: number;
  programList: IProgramList[] | [];
  error: string | null | Error;
}

export interface IProgramList {
  _id: string;
  name: string;
  tenant_id: string;
  site: string;
  is_active: boolean;
  created_at: string;
}

export interface IFetchProgramListSuccessPayload {
  total: number;
  programs: IProgramList[];
  limit: number | null;
}

export interface IFetchProgramListRequest {
  type: typeof ACTION_TYPES.FETCH_PROGRAM_LIST_REQUEST;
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

export interface IFetchProgramListSuccess {
  type: typeof ACTION_TYPES.FETCH_PROGRAM_LIST_SUCCESS;
  payload: IFetchProgramListSuccessPayload;
}

export interface IFetchProgramListFailure {
  type: typeof ACTION_TYPES.FETCH_PROGRAM_LIST_FAILURE;
  error: Error;
}

export interface IClearProgramList {
  type: typeof ACTION_TYPES.CLEAR_PROGRAM_LIST;
}

export type ProgramActions =
  | IFetchProgramListRequest
  | IFetchProgramListSuccess
  | IFetchProgramListFailure
  | IClearProgramList;
