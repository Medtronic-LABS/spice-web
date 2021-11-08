import * as ACTION_TYPES from './actionTypes';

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
}

export type SuperAdminActions = IFetchSuperAdminsRequest | IFetchSuperAdminsSuccess | IFetchSuperAdminsFailure;
