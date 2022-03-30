import * as WORKFLOW_TYPES from './actionTypes';
import {
  IFetchFormMetaRequest,
  IFetchFormMetaSuccess,
  IFetchFormMetaFailure,
  FormLogType,
  ICustomizeFormRequest,
  ICustomizeFormSuccess,
  ICustomizeFormFailure
} from './types';

export const fetchFormMetaRequest = ({
  formType,
  successCb,
  failureCb
}: Omit<IFetchFormMetaRequest, 'type'>): IFetchFormMetaRequest => ({
  type: WORKFLOW_TYPES.FETCH_FORM_META_REQUEST,
  formType,
  successCb,
  failureCb
});

export const fetchFormMetaSuccess = ({
  formType,
  payload
}: Omit<IFetchFormMetaSuccess, 'type'>): IFetchFormMetaSuccess => ({
  type: WORKFLOW_TYPES.FETCH_FORM_META_SUCCESS,
  payload,
  formType
});

export const fetchFormMetaFailure = (): IFetchFormMetaFailure => ({
  type: WORKFLOW_TYPES.FETCH_FORM_META_FAILURE
});

export const clearFormMeta = (formType: FormLogType) => ({
  type: WORKFLOW_TYPES.CLEAR_FORM_META,
  formType
});

export const customizeFormRequest = ({
  formType,
  payload,
  tenantId,
  regionId
}: Omit<ICustomizeFormRequest, 'type'>): ICustomizeFormRequest => ({
  type: WORKFLOW_TYPES.CUSTOMIZE_FORM_REQUEST,
  payload,
  tenantId,
  regionId,
  formType
});

export const customizeFormSuccess = (): ICustomizeFormSuccess => ({
  type: WORKFLOW_TYPES.CUSTOMIZE_FORM_SUCCESS
});

export const customizeFormFailure = (): ICustomizeFormFailure => ({
  type: WORKFLOW_TYPES.CUSTOMIZE_FORM_FAILURE
});
