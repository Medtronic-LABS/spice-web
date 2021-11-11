import * as ACTION_TYPES from './actionTypes';

export interface IOperatingUnit {
  name: string;
  _id: string;
  tenant_id: string;
}

export interface IOperatingUnitSummary {
  id: string;
  name: string;
  siteCount: number;
  groupCount: number;
  formDataId: string;
}

export interface IOperatingUnitList {
  name: string;
  email: string;
  address: string;
  county: string;
  accounts: string;
}

export interface IOperatingUnitState {
  operatingUnit?: IOperatingUnit;
  operatingUnitList: IOperatingUnitList[];
  operatingUnitDashboardList: IOperatingUnitSummary[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
}

export interface IFetchOperaingUnitsSuccessPayload {
  operatingUnitDashboardList: IOperatingUnitSummary[];
  total: number;
  isLoadMore?: boolean;
}

export interface IFetchOperaingUnitsRequest {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST;
  isLoadMore?: boolean;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchOperaingUnitsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchOperaingUnitsSuccess {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS;
  payload: IFetchOperaingUnitsSuccessPayload;
}

export interface IFetchOperaingUnitsFailure {
  type: typeof ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE;
  error: Error;
}

export type OperatingUnitActions = IFetchOperaingUnitsRequest | IFetchOperaingUnitsSuccess | IFetchOperaingUnitsFailure;
