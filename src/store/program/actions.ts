import * as PROGRAM_TYPES from './actionTypes';

import {
  IClearProgramList,
  IFetchProgramListFailure,
  IFetchProgramListRequest,
  IFetchProgramListSuccess,
  IFetchProgramListSuccessPayload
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
