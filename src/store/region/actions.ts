import * as REGION_TYPES from './actionTypes';
import {
  IFetchRegionsRequest,
  IFetchRegionsSuccess,
  IFetchRegionsFailure,
  IFetchRegionsSuccessPayload,
  IFetchRegionsFailurePayload,
  ICreateRegionRequest,
  ICreateRegionFailure,
  ICreateRegionFailurePayload,
  ICreateRegionSuccess,
  ICreateRegionRequestPayload
} from './types';

export const fetchRegionsRequest = ({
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
  successCb?: (payload: IFetchRegionsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchRegionsRequest => ({
  type: REGION_TYPES.FETCH_REGIONS_REQUEST,
  skip,
  limit,
  isLoadMore,
  search,
  successCb,
  failureCb
});

export const fetchRegionsSuccess = (
  payload: IFetchRegionsSuccessPayload
): IFetchRegionsSuccess => ({
  type: REGION_TYPES.FETCH_REGIONS_SUCCESS,
  payload
});

export const fetchRegionsFailure = (
  payload: IFetchRegionsFailurePayload
): IFetchRegionsFailure => ({
  type: REGION_TYPES.FETCH_REGIONS_FAILURE,
  payload
});

export const createRegionRequest = ({
  data,
  successCb,
  failureCb
}: ICreateRegionRequestPayload): ICreateRegionRequest => ({
  type: REGION_TYPES.CREATE_REGION_REQUEST,
  data,
  successCb,
  failureCb
});

export const createRegionSuccess = (): ICreateRegionSuccess => ({
  type: REGION_TYPES.CREATE_REGION_SUCCESS
});

export const createRegionFailure = (
  payload: ICreateRegionFailurePayload
): ICreateRegionFailure => ({
  type: REGION_TYPES.CREATE_REGION_FAILURE,
  payload
});
