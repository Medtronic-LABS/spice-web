import * as ACTION_TYPES from './actionTypes';

export type FormLogType = 'screeninglog' | 'bplog' | 'glucoselog' | 'patient';
export type FormType = 'screening' | 'enrollment' | 'assessment';

export interface IWorkflowState {
  formMeta: null | any;
  loading: boolean;
  loadingMeta: boolean;
}

export interface IFetchFormMetaRequest {
  type: typeof ACTION_TYPES.FETCH_FORM_META_REQUEST;
  formType: FormType;
  successCb?: (payload: any) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchFormMetaSuccess {
  type: typeof ACTION_TYPES.FETCH_FORM_META_SUCCESS;
  payload: any;
  formType: FormType;
}
export interface IFetchFormMetaFailure {
  type: typeof ACTION_TYPES.FETCH_FORM_META_FAILURE;
}

export interface ICustomizeFormRequest {
  type: typeof ACTION_TYPES.CUSTOMIZE_FORM_REQUEST;
  formType: FormType;
  tenantId: string;
  regionId: string;
  payload: any;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICustomizeFormSuccess {
  type: typeof ACTION_TYPES.CUSTOMIZE_FORM_SUCCESS;
}
export interface ICustomizeFormFailure {
  type: typeof ACTION_TYPES.CUSTOMIZE_FORM_FAILURE;
}

export interface IClearFormMeta {
  type: typeof ACTION_TYPES.CLEAR_FORM_META;
  formType: FormType;
}

export type WorkflowActions = IFetchFormMetaRequest | IFetchFormMetaSuccess | IFetchFormMetaFailure | IClearFormMeta;
