import * as ACTION_TYPES from './actionTypes';
import {
  IFetchLabtestsSuccessPayload,
  IFetchLabtestsRequest,
  IFetchLabtestsSuccess,
  IFetchLabtestsFailure,
  IFetchLabtest
} from './types';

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
