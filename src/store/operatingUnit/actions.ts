import {
  IFetchOperaingUnitDetailFail,
  IFetchOperaingUnitDetailSuccess,
  IFetchOUDashboardListFailure,
  IFetchOUDashboardListRequest,
  IFetchOUDashboardListSuccess,
  IFetchOUDashboardListSuccessPayload,
  ICreateOperatingUnitRequest,
  ICreateOperatingUnitRequestPayload,
  IFetchOperatingUnitDetailReq,
  IFetchOperatingUnitDetailReqPayload,
  IOperatingUnitAdmin,
  IOperatingUnitDetail,
  ISearchOperatingUnitAdminSuccess,
  IFetchOperatingUnitListRequest,
  IFetchOperatingUnitListSuccess,
  IFetchOperatingUnitListFailure,
  IFetchOperatingUnitListSuccessPayload
} from './types';
import * as ACTION_TYPES from './actionTypes';

export const fetchOUDashboardListRequest = ({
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
  successCb?: (payload: IFetchOUDashboardListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchOUDashboardListRequest => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_REQUEST,
  skip,
  limit,
  isLoadMore,
  search,
  successCb,
  failureCb
});

export const fetchOUDashboardListSuccess = (
  payload: IFetchOUDashboardListSuccessPayload
): IFetchOUDashboardListSuccess => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_SUCCESS,
  payload
});

export const fetchOUDashboardListFailure = (error: Error): IFetchOUDashboardListFailure => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_FAILURE,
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

export const fetchOperatingUnitListRequest = ({
  tenantId,
  skip,
  limit,
  search,
  failureCb
}: {
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  failureCb?: (error: Error) => void;
}): IFetchOperatingUnitListRequest => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST,
  tenantId,
  skip,
  limit,
  search,
  failureCb
});

export const fetchOperatingUnitListSuccess = (
  payload: IFetchOperatingUnitListSuccessPayload
): IFetchOperatingUnitListSuccess => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS,
  payload
});

export const fetchOperatingUnitListFailure = (error: Error): IFetchOperatingUnitListFailure => ({
  type: ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE,
  error
});

export const createOperatingUnitRequest = ({
  payload,
  successCb,
  failureCb
}: ICreateOperatingUnitRequestPayload): ICreateOperatingUnitRequest => ({
  type: ACTION_TYPES.CREATE_OPERATING_UNIT_REQUEST,
  payload,
  successCb,
  failureCb
});

export const createOperatingUnitSuccess = () => ({
  type: ACTION_TYPES.CREATE_OPERATING_UNIT_SUCCESS
});

export const createOperatingUnitFailure = () => ({
  type: ACTION_TYPES.CREATE_OPERATING_UNIT_FAILURE
});
