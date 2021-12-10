import * as ACTION_TYPES from './actionTypes';

export interface ILabTest {
  _id: string;
  name: string;
  unit: string;
  gender: string;
  minimum_value: string;
  maximum_value: string;
  tenant_id: string;
}

export interface ILabTestForm extends Omit<ILabTest, '_id'> {}
export interface ILabTestFormValues extends Omit<ILabTest, '_id' | 'gender'> {
  gender: { value: string; label: string };
}
export interface ILabTestEditFormValue extends Omit<ILabTest, 'gender'> {
  gender: { value: string; label: string };
}
export interface ILabtestState {
  lab_tests: ILabTest[];
  loading: boolean;
  total: number;
  error: string | null | Error;
}

export interface ILabTestPayload {
  lab_test: ILabTestForm[];
}

export interface IAddLabTestRequestPayload {
  data: ILabTestForm[];
  successCb: () => void;
  failureCb: (error: Error) => void;
}

export interface ICreateLabtestRequest {
  type: typeof ACTION_TYPES.CREATE_LABTEST_REQUEST;
  data: ILabTestForm[];
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateLabtestRequestPayload {
  data: ILabTestForm[];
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
  | IUpdateLabtestRequest
  | IUpdateLabtestSuccess
  | IUpdateLabtestFailure
  | IDeleteLabtestRequest
  | IDeleteLabtestSuccess
  | IDeleteLabtestFailure;
