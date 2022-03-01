import * as PROGRAM_TYPES from './actionTypes';

import {
  IClearProgramList,
  IFetchProgramListFailure,
  IFetchProgramListRequest,
  IFetchProgramListSuccess,
  IFetchProgramListSuccessPayload,
  ICreateProgramFail,
  ICreateProgramRequest,
  ICreateProgramSuccess,
  ICreateProgramPayload
} from './types';

export const fetchProgramListRequest = ({
  data,
  failureCb
}: Omit<IFetchProgramListRequest, 'type'>): IFetchProgramListRequest => ({
  type: PROGRAM_TYPES.FETCH_PROGRAM_LIST_REQUEST,
  data,
  failureCb
});

export const fetchProgramListSuccess = (payload: IFetchProgramListSuccessPayload): IFetchProgramListSuccess => ({
  type: PROGRAM_TYPES.FETCH_PROGRAM_LIST_SUCCESS,
  payload
});

export const fetchProgramListFailure = (error: Error): IFetchProgramListFailure => ({
  type: PROGRAM_TYPES.FETCH_PROGRAM_LIST_FAILURE,
  error
});

export const clearProgramList = (): IClearProgramList => ({
  type: PROGRAM_TYPES.CLEAR_PROGRAM_LIST
});

export const createProgram = ({ data, successCb, failureCb }: ICreateProgramPayload): ICreateProgramRequest => ({
  type: PROGRAM_TYPES.CREATE_PROGRAM_REQUEST,
  data,
  successCb,
  failureCb
});

export const createProgramSuccess = (): ICreateProgramSuccess => ({
  type: PROGRAM_TYPES.CREATE_PROGRAM_REQUEST_SUCCESS
});

export const createProgramFail = (error: Error): ICreateProgramFail => ({
  type: PROGRAM_TYPES.CREATE_PROGRAM_REQUEST_FAIL,
  error
});
