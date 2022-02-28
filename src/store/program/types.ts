import * as ACTION_TYPES from './actionTypes';

export interface IProgramState {
  loading: boolean;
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

export interface IFetchProgramListRequest {
  type: typeof ACTION_TYPES.FETCH_PROGRAM_LIST_REQUEST;
  failureCb?: (error: Error) => void;
}

export type ProgramActions = IFetchProgramListRequest;
