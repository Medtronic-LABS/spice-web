import {
  IFetchOperaingUnitsFailure,
  IFetchOperaingUnitsRequest,
  IFetchOperaingUnitsSuccess,
  IFetchOperaingUnitsSuccessPayload
} from './types';
import * as ACTION_TYPES from './actionTypes';

export const fetchOperatingUnitsRequest = ({
  skip,
  limit,
  isLoadMore,
  search,
  successCb,
  failureCb
}: {
  skip: number;
  limit: number | null;
  isLoadMore?: boolean;
  search?: string;
  successCb?: (payload: IFetchOperaingUnitsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchOperaingUnitsRequest => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST,
  skip,
  limit,
  isLoadMore,
  search,
  successCb,
  failureCb
});

export const fetchOperatingUnitsSuccess = (payload: IFetchOperaingUnitsSuccessPayload): IFetchOperaingUnitsSuccess => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS,
  payload
});

export const fetchOperatingUnitsFailure = (error: Error): IFetchOperaingUnitsFailure => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE,
  error
});
