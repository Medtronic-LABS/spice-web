import * as REGION_TYPES from './actionTypes';
import {
  IFetchRegionsRequest,
  IFetchRegionsSuccess,
  IFetchRegionsFailure,
  IFetchRegionsSuccessPayload,
  ICreateRegionRequest,
  ICreateRegionFailure,
  ICreateRegionFailurePayload,
  ICreateRegionSuccess,
  ICreateRegionRequestPayload,
  IFetchRegionDetailReq,
  IFetchRegionDetailSuccess, IFetchRegionDetailFail, IRegionDetail,
  IFetchRegionDetailReqPayload,
  IRegionAdmin, ISearchRegionAdminSuccess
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
  error: Error
): IFetchRegionsFailure => ({
  type: REGION_TYPES.FETCH_REGIONS_FAILURE,
  error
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

export const fetchRegionDetailReq = (
  payload: IFetchRegionDetailReqPayload
): IFetchRegionDetailReq  => ({
  type: REGION_TYPES.FETCH_REGION_DETAIL_REQUEST,
  payload
});

export const fetchRegionDetailSuccess = (
  payload: IRegionDetail
): IFetchRegionDetailSuccess => ({
  type: REGION_TYPES.FETCH_REGION_DETAIL_SUCCESS,
  payload
});

export const fetchRegionDetailFail = (
  error: Error
): IFetchRegionDetailFail => ({
  type: REGION_TYPES.FETCH_REGION_DETAIL_FAILURE,
  error
});

export const searchUserSuccess = (
  payload: IRegionAdmin[]
): ISearchRegionAdminSuccess => ({
  type: REGION_TYPES.SEACRH_REGION_USER_SUCCESS,
  payload
});
