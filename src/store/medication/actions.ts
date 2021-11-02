import * as MEDICATION_TYPES from './actionTypes';
import {
  IFetchMedicationListReq,
  IFetchMedicationListReqPayload,
  IFetchMedicationListSuccess,
  IFetchMedicationListFailure,
  IFetchMedicationListSuccessPayload
} from './types';

export const fetchMedicationListReq = ({
  skip,
  limit,
  search,
  payload,
  failureCb
}: {
  skip: number;
  limit: number | null;
  search: string;
  payload: IFetchMedicationListReqPayload;
  failureCb?: (error: Error) => void;
}): IFetchMedicationListReq => ({
  type: MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_REQUEST,
  skip,
  limit,
  search,
  payload,
  failureCb
});

export const fetchMedicationListSuccess = (
  payload: IFetchMedicationListSuccessPayload
): IFetchMedicationListSuccess => ({
  type: MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_SUCCESS,
  payload
});

export const fetchMedicationlistFail = (
  error: Error
): IFetchMedicationListFailure => ({
  type: MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_FAILURE,
  error
});
