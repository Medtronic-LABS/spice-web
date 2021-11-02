import * as ACTION_TYPES from './actionTypes';

interface IList {
  _id: string;
  name: string;
}
export interface IMedicationList {
  _id: string;
  medication: IList;
  classification: IList;
  country: IList;
  brand: IList;
  dosage_form: IList;
}

export interface IMedicationState {
  loading: boolean;
  total: number;
  list: IMedicationList[];
  error: string | null | Error;
}

export interface IFetchMedicationListFailurePayload {
  error: string;
}

export interface IFetchMedicationListReqPayload {
  tenantId: string;
  countryId: string;
}

export interface IFetchMedicationListSuccessPayload {
  list: IMedicationList[];
  total: number;
}

export interface IFetchMedicationListReq {
  type: typeof ACTION_TYPES.FETCH_MEDICATIONS_LIST_REQUEST;
  skip: number;
  limit: number | null;
  search?: string;
  payload: IFetchMedicationListReqPayload;
  failureCb?: (error: Error) => void;
}

export interface IFetchMedicationListSuccess {
  type: typeof ACTION_TYPES.FETCH_MEDICATIONS_LIST_SUCCESS;
  payload: IFetchMedicationListSuccessPayload;
}

export interface IFetchMedicationListFailure {
  type: typeof ACTION_TYPES.FETCH_MEDICATIONS_LIST_FAILURE;
  error: Error;
}

export type MedicationActions = IFetchMedicationListReq | IFetchMedicationListSuccess | IFetchMedicationListFailure;
