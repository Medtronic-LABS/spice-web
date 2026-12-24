import * as COMMON_TYPES from './actionTypes';
import {
  IFetchSideMenuPayload,
  IFetchSideMenuRequest,
  IFetchSideMenuSuccess,
  IFetchSideMenuFailure,
  IFetchSideMenuResponse,
  IClearSideMenu,
  IClearLabelName,
  ISetLabelName,
  ILabelName,
  ISetWorkflowTitle,
  IWorkflowTitle
} from './types';

export const fetchSideMenuRequest = (payload: IFetchSideMenuPayload): IFetchSideMenuRequest => ({
  type: COMMON_TYPES.FETCH_SIDEMENU_REQUEST,
  payload
});

export const fetchSideMenuSuccess = (payload: IFetchSideMenuResponse): IFetchSideMenuSuccess => ({
  type: COMMON_TYPES.FETCH_SIDEMENU_SUCCESS,
  payload
});

export const fetchSideMenuFailure = (error: Error): IFetchSideMenuFailure => ({
  type: COMMON_TYPES.FETCH_SIDEMENU_FAILURE,
  error
});

export const clearSideMenu = (): IClearSideMenu => ({
  type: COMMON_TYPES.CLEAR_SIDEMENU
});

export const setLabelName = (values: ILabelName): ISetLabelName => ({
  type: COMMON_TYPES.SET_LABELNAME,
  values
});

export const clearLabelName = (): IClearLabelName => ({
  type: COMMON_TYPES.CLEAR_LABELNAME
});

/** The open workflow's name for the breadcrumb (UHIS-4043). */
export const setWorkflowTitle = (title: IWorkflowTitle): ISetWorkflowTitle => ({
  type: COMMON_TYPES.SET_WORKFLOW_TITLE,
  title
});
