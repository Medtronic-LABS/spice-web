import * as ACTION_TYPES from './actionTypes';
import { ITimezone } from '../user/types';

interface ISuperAdmin {
  _id: string;
  name: string;
  email: string;
  view_reports: boolean;
}

export interface ISuperAdminState {
  loading: boolean;
  superAdmins: ISuperAdmin[];
  total: number;
  error: string | null | Error;
}

export interface IFetchSuperAdminsSuccessPayload {
  superAdmins: ISuperAdmin[];
  total: number;
}

export interface IFetchSuperAdminsRequest {
  type: typeof ACTION_TYPES.FETCH_SUPERADMINS_REQUEST;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchSuperAdminsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}

export interface IFetchSuperAdminsSuccess {
  type: typeof ACTION_TYPES.FETCH_SUPERADMINS_SUCCESS;
  payload: IFetchSuperAdminsSuccessPayload;
}

export interface IFetchSuperAdminsFailure {
  type: typeof ACTION_TYPES.FETCH_SUPERADMINS_FAILURE;
  error: Error;
}

export interface ISuperAdminUser {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: number;
  address: string;
  username: string;
  gender: string;
  country_code: string;
  country?: string;
  is_report_admin: string;
}

export interface ICreateSuperAdminReq {
  type: typeof ACTION_TYPES.CREATE_SUPER_ADMIN_REQUEST;
  data: ICreateSuperAdmin[];
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface ICreateSuperAdminFail {
  type: typeof ACTION_TYPES.CREATE_SUPER_ADMIN_FAILURE;
  error: Error;
}

export interface ICreateSuperAdminSuccess {
  type: typeof ACTION_TYPES.CREATE_SUPER_ADMIN_SUCCESS;
}

export interface ISuperAdminFormValues {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
  username: string;
  gender: string;
  timezone: ITimezone;
  country?: string;
  roles: { default: string[] };
  is_super_admin: boolean;
  is_report_admin: string;
}

export interface ICreateSuperAdmin extends Omit<ISuperAdminFormValues, 'timezone' | 'is_report_admin'> {
  timezone: string;
  is_report_admin: boolean;
}

export interface IDeleteSuperAdminPayload {
  _id: string;
  is_deleted: boolean;
}

export interface IDeleteSuperAdminReq {
  type: typeof ACTION_TYPES.DELETE_SUPER_ADMIN_REQUEST;
  data: IDeleteSuperAdminPayload;
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}

export interface IDeleteSuperAdminSuccess {
  type: typeof ACTION_TYPES.DELETE_SUPER_ADMIN_SUCCESS;
}

export interface IDeleteSuperAdminFail {
  type: typeof ACTION_TYPES.DELETE_SUPER_ADMIN_FAIL;
  error: Error;
}

export type SuperAdminActions =
  | ICreateSuperAdminReq
  | ICreateSuperAdminFail
  | ICreateSuperAdminSuccess
  | IFetchSuperAdminsRequest
  | IFetchSuperAdminsSuccess
  | IFetchSuperAdminsFailure
  | IDeleteSuperAdminReq
  | IDeleteSuperAdminSuccess
  | IDeleteSuperAdminFail;
