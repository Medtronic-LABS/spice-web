import * as ACTION_TYPES from './actionTypes';
import {
  ICreateLabtestFailure,
  ICreateLabtestRequest,
  ICreateLabtestRequestPayload,
  ICreateLabtestSuccess,
  IFetchLabtestsSuccessPayload,
  IFetchLabtestsRequest,
  IFetchLabtestsSuccess,
  IFetchLabtestsFailure,
  IFetchLabtest,
  IUpdateLabtestRequestPayload,
  IUpdateLabtestRequest,
  IUpdateLabtestSuccess,
  IUpdateLabtestFailure
} from './types';

export const createLabtestRequest = ({
  data,
  successCb,
  failureCb
}: ICreateLabtestRequestPayload): ICreateLabtestRequest => ({
  type: ACTION_TYPES.CREATE_LABTEST_REQUEST,
  data,
  successCb,
  failureCb
});

export const createLabtestSuccess = (): ICreateLabtestSuccess => ({
  type: ACTION_TYPES.CREATE_LABTEST_SUCCESS
});

export const createLabtestFailure = (): ICreateLabtestFailure => ({
  type: ACTION_TYPES.CREATE_LABTEST_FAILURE
});

export const fetchLabtestsRequest = ({
  data,
  successCb,
  failureCb
}: {
  data: IFetchLabtest;
  successCb?: (payload: IFetchLabtestsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchLabtestsRequest => ({
  type: ACTION_TYPES.FETCH_LABTEST_REQUEST,
  data,
  successCb,
  failureCb
});

export const fetchLabtestsSuccess = (payload: IFetchLabtestsSuccessPayload): IFetchLabtestsSuccess => ({
  type: ACTION_TYPES.FETCH_LABTEST_SUCCESS,
  payload
});

export const fetchLabtestsFailure = (error: Error): IFetchLabtestsFailure => ({
  type: ACTION_TYPES.FETCH_LABTEST_FAILURE,
  error
});

export const updateLabtestRequest = ({
  data,
  successCb,
  failureCb
}: IUpdateLabtestRequestPayload): IUpdateLabtestRequest => ({
  type: ACTION_TYPES.UPDATE_LABTEST_REQUEST,
  data,
  successCb,
  failureCb
});

export const updateLabtestSuccess = (): IUpdateLabtestSuccess => ({
  type: ACTION_TYPES.UPDATE_LABTEST_SUCCESS
});

export const updateLabtestFailure = (error: Error): IUpdateLabtestFailure => ({
  type: ACTION_TYPES.UPDATE_LABTEST_FAILURE,
  error
});
