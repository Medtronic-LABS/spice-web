import * as ACTION_TYPES from './actionTypes';

export interface IList {
  _id: string;
  name: string;
}

export interface IDosageUnit {
  core_type: string;
  created_at: string;
  created_by: string;
  display_order: number;
  is_deleted: boolean;
  unit: string;
  updated_at: string;
  updated_by: string;
  _id: string;
}
export interface IMedicationList {
  _id: string;
  medication_name: string;
  country: string;
  brand: string;
  brand_name: string;
  classification: string;
  classification_name: string;
  dosage_form: string;
  dosage_form_name: string;
  dosage_unit: string;
  dosage_unit_name: string;
  tenant_id: string;
}

export interface IMedicationState {
  loading: boolean;
  classificationsLoading: boolean;
  brandsLoading: boolean;
  dosageFormsLoading: boolean;
  total: number;
  list: IMedicationList[];
  classifications: IList[];
  brands: IList[];
  dosageForms: IList[];
  dosageUnits: IDosageUnit[];
  dosageUnitsLoading: boolean;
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

export interface IFetchClassificationSuccessPayload {
  classifications: IList[];
}
export interface IFetchBrandsSuccessPayload {
  brands: IList[];
}
export interface IFetchClassificationsReq {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS_REQUEST;
  countryId: string;
}

export interface IFetchClassificationSuccess {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS_SUCCESS;
  payload: IFetchClassificationSuccessPayload;
}

export interface IFetchClassificationFailure {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS_FAILURE;
}

export interface IFetchBrandReq {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_BRANDS;
  countryId: string;
  classificationId: string;
  successCb?: (brands: IList[]) => void;
}

export interface IFetchBrandSuccess {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_BRANDS_SUCCESS;
  payload: IFetchBrandsSuccessPayload;
}

export interface IFetchBrandFailure {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_BRANDS_FAILURE;
}

export interface IRemoveBrands {
  type: typeof ACTION_TYPES.REMOVE_MEDICATION_BRANDS;
}

export interface IFetchDosageFormSuccessPayload {
  dosageForms: IList[];
}

export interface IFetchDosageFormReq {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_FORM;
  failureCb?: (error: Error) => void;
}

export interface IFetchDosageFormSuccess {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_FORM_SUCCESS;
  payload: IFetchDosageFormSuccessPayload;
}

export interface IFetchDosageFormFailure {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_FORM_FAILURE;
}

export interface IMedicationPayload {
  medication_name: string;
  country: string;
  classification: string;
  classification_name: string;
  brand: string;
  brand_name: string;
  dosage_form: string;
  dosage_form_name: string;
  dosage_unit: string;
  dosage_unit_name: string;
  tenant_id?: string;
  _id?: string;
}

export interface ICreateMedicationRequestPayload {
  data: IMedicationPayload[];
  successCb: () => void;
  failureCb: (error: Error) => void;
}

export interface ICreateMedicationRequest {
  type: typeof ACTION_TYPES.CREATE_MEDICATION_REQUEST;
  data: any;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateMedicationSuccess {
  type: typeof ACTION_TYPES.CREATE_MEDICATION_SUCCESS;
}

export interface ICreateMedicationFailure {
  type: typeof ACTION_TYPES.CREATE_MEDICATION_FAILURE;
  error: Error;
}

export interface IUpdateMedicationReq {
  type: typeof ACTION_TYPES.UPDATE_MEDICATION_REQUEST;
  data: IMedicationPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IUpdateMedicationSuccess {
  type: typeof ACTION_TYPES.UPDATE_MEDICATION_SUCCESS;
}

export interface IUpdateMedicationFailure {
  type: typeof ACTION_TYPES.UPDATE_MEDICATION_FAILURE;
  error: Error;
}

export interface IDeleteMedicationRequestPayload {
  _id: string;
  tenant_id: string;
}

export interface IDeleteMedicationRequest {
  type: typeof ACTION_TYPES.DELETE_MEDICATION_REQUEST;
  data: IDeleteMedicationRequestPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteMedicationSuccess {
  type: typeof ACTION_TYPES.DELETE_MEDICATION_SUCCESS;
}

export interface IDeleteMedicationFailure {
  type: typeof ACTION_TYPES.DELETE_MEDICATION_FAILURE;
  error: Error;
}

export interface IValidateMedication {
  type: typeof ACTION_TYPES.VALIDATE_MEDICATION;
  data: IMedicationPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchDosageUnitsRequest {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_UNIT_REQUEST;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchDosageUnitsSuccessPayload {
  dosageUnits: IDosageUnit[];
}

export interface IFetchDosageUnitsSuccess {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_UNIT_SUCCESS;
  payload: IFetchDosageUnitsSuccessPayload;
}

export interface IFetchDosageUnitsFailure {
  type: typeof ACTION_TYPES.FETCH_MEDICATION_DOSAGE_UNIT_FAILURE;
}

export type MedicationActions =
  | IFetchMedicationListReq
  | IFetchMedicationListSuccess
  | IFetchMedicationListFailure
  | IFetchClassificationsReq
  | IFetchClassificationSuccess
  | IFetchClassificationFailure
  | IFetchBrandReq
  | IFetchBrandSuccess
  | IFetchBrandFailure
  | IRemoveBrands
  | IFetchDosageFormReq
  | IFetchDosageFormSuccess
  | IFetchDosageFormFailure
  | ICreateMedicationRequest
  | ICreateMedicationSuccess
  | ICreateMedicationFailure
  | IUpdateMedicationReq
  | IUpdateMedicationSuccess
  | IUpdateMedicationFailure
  | IDeleteMedicationRequest
  | IDeleteMedicationSuccess
  | IDeleteMedicationFailure
  | IValidateMedication
  | IFetchDosageUnitsRequest
  | IFetchDosageUnitsSuccess
  | IFetchDosageUnitsFailure;
