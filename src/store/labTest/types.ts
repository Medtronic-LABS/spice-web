import * as ACTION_TYPES from './actionTypes';

export interface ILabTest {
  _id: string;
  name: string;
  is_active: boolean;
  tenant_id: string;
  country: string;
  updated_at?: string;
  display_order?: number;
  lab_results?: ILabResult[];
}

export interface ILabTestFormValues {
  name: string;
  is_active: boolean;
  lab_results: ILabResult[];
  display_order: number;
}
export interface ILabtestState {
  lab_tests: ILabTest[];
  loading: boolean;
  total: number;
  error: string | null | Error;
}

export interface ILabResult {
  _id?: string;
  is_deleted?: boolean;
  display_order: number;
  name: string;
}
export interface ILabTestCreateReqPayload {
  lab_results: ILabResult[];
  name: string;
  is_active: boolean;
  country: string;
  tenant_id: string;
}

export interface ICreateLabtestRequest {
  type: typeof ACTION_TYPES.CREATE_LABTEST_REQUEST;
  data: ILabTestCreateReqPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateLabtestRequestPayload {
  data: ILabTestCreateReqPayload;
  successCb: () => void;
  failureCb: (error: Error) => void;
}
export interface ICreateLabtestSuccess {
  type: typeof ACTION_TYPES.CREATE_LABTEST_SUCCESS;
}
export interface ICreateLabtestFailure {
  type: typeof ACTION_TYPES.CREATE_LABTEST_FAILURE;
}

export interface IFetchLabtest {
  tenant_id: string;
  skip: number;
  limit: number | null;
  searchName?: string;
}

export interface IFetchLabtestsSuccessPayload {
  labtests: ILabTest[];
  total: number;
}

export interface IFetchLabtestsRequest {
  type: typeof ACTION_TYPES.FETCH_LABTEST_REQUEST;
  data: IFetchLabtest;
  successCb?: (payload: IFetchLabtestsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchLabtestsSuccess {
  type: typeof ACTION_TYPES.FETCH_LABTEST_SUCCESS;
  payload: IFetchLabtestsSuccessPayload;
}

export interface IFetchLabtestsFailure {
  type: typeof ACTION_TYPES.FETCH_LABTEST_FAILURE;
  error: Error;
}

export interface IFetchLabtestByIdRequest {
  type: typeof ACTION_TYPES.FETCH_LABTEST_BY_ID_REQUEST;
  payload: { _id: string; tenant_id: string };
  successCb?: (payload: ILabTest) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchLabtestByIdSuccess {
  type: typeof ACTION_TYPES.FETCH_LABTEST_BY_ID_SUCCESS;
  payload: ILabTest;
}

export interface IFetchLabtestByIdFailure {
  type: typeof ACTION_TYPES.FETCH_LABTEST_BY_ID_FAILURE;
}
export interface IFetchLabtestDetailReqPayload {
  tenant_id: string;
  _id: string;
  successCb?: (data: ILabTest) => void;
  failureCb: (error: Error) => void;
}

export interface IUpdateLabtestRequest {
  type: typeof ACTION_TYPES.UPDATE_LABTEST_REQUEST;
  data: ILabTest;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateLabtestRequestPayload {
  data: ILabTest;
  successCb: () => void;
  failureCb: (error: Error) => void;
}
export interface IUpdateLabtestSuccess {
  type: typeof ACTION_TYPES.UPDATE_LABTEST_SUCCESS;
}
export interface IUpdateLabtestFailure {
  type: typeof ACTION_TYPES.UPDATE_LABTEST_FAILURE;
  error: Error;
}

export interface IDeleteLabtestRequestPayload {
  _id: string;
  tenant_id: string;
}

export interface IDeleteLabtestRequest {
  type: typeof ACTION_TYPES.DELETE_LABTEST_REQUEST;
  data: IDeleteLabtestRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteLabtestSuccess {
  type: typeof ACTION_TYPES.DELETE_LABTEST_SUCCESS;
}

export interface IDeleteLabtestFailure {
  type: typeof ACTION_TYPES.DELETE_LABTEST_FAILURE;
  error: Error;
}

export type LabtestActions =
  | ICreateLabtestRequest
  | ICreateLabtestSuccess
  | ICreateLabtestFailure
  | IFetchLabtestsRequest
  | IFetchLabtestsSuccess
  | IFetchLabtestsFailure
  | IFetchLabtestByIdRequest
  | IFetchLabtestByIdSuccess
  | IFetchLabtestByIdFailure
  | IUpdateLabtestRequest
  | IUpdateLabtestSuccess
  | IUpdateLabtestFailure
  | IDeleteLabtestRequest
  | IDeleteLabtestSuccess
  | IDeleteLabtestFailure;
