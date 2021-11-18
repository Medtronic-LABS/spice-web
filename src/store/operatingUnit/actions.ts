import {
  IFetchOperaingUnitDetailFail,
  IFetchOperaingUnitDetailSuccess,
  IFetchOperaingUnitsFailure,
  IFetchOperaingUnitsRequest,
  IFetchOperaingUnitsSuccess,
  IFetchOperaingUnitsSuccessPayload,
  IFetchOperatingUnitDetailReq,
  IFetchOperatingUnitDetailReqPayload,
  IOperatingUnitAdmin,
  IOperatingUnitDetail,
  ISearchOperatingUnitAdminSuccess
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

export const fetchOperatingUnitDetail = (
  payload: IFetchOperatingUnitDetailReqPayload
): IFetchOperatingUnitDetailReq => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST,
  payload
});

export const fetchOperatingUnitDetailSuccess = (payload: IOperatingUnitDetail): IFetchOperaingUnitDetailSuccess => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_SUCCESS,
  payload
});

export const fetchOperatingUnitDetailFail = (error: Error): IFetchOperaingUnitDetailFail => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_FAILURE,
  error
});

export const searchUserSuccess = (payload: IOperatingUnitAdmin[]): ISearchOperatingUnitAdminSuccess => ({
  type: ACTION_TYPES.SEACRH_OPERATING_UNIT_USER_SUCCESS,
  payload
});
