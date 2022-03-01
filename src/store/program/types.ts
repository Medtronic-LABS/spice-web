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
export interface IProgramFormValues {
  name: string;
  site: { name: string; _id: string };
  operating_unit: { name: string; _id: string; tenant_id: string };
  account: { name: string; _id: string };
  status: boolean;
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
export interface ICreateProgramReqPayload {
  name: string;
  country: string;
  account: string;
  operating_unit: string;
  site: string;
  tenant_id: string;
}

export interface ICreateProgramPayload {
  data: ICreateProgramReqPayload;
  successCb: () => void;
  failureCb: (e: Error) => void;
}
export interface ICreateProgramRequest {
  type: typeof ACTION_TYPES.CREATE_PROGRAM_REQUEST;
  data: ICreateProgramReqPayload;
  successCb: () => void;
  failureCb: (e: Error) => void;
}

export interface ICreateProgramSuccess {
  type: typeof ACTION_TYPES.CREATE_PROGRAM_REQUEST_SUCCESS;
}

export interface ICreateProgramFail {
  type: typeof ACTION_TYPES.CREATE_PROGRAM_REQUEST_FAIL;
  error: Error;
}

export type ProgramActions =
  | IFetchProgramListRequest
  | IFetchProgramListSuccess
  | IFetchProgramListFailure
  | IClearProgramList
  | ICreateProgramRequest
  | ICreateProgramSuccess
  | ICreateProgramFail;
