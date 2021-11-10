import * as SUPERADMIN_TYPES from './actionTypes';
import {
  IFetchSuperAdminsRequest,
  IFetchSuperAdminsSuccess,
  IFetchSuperAdminsFailure,
  IFetchSuperAdminsSuccessPayload,
  ICreateSuperAdminFail,
  ICreateSuperAdminReq,
  ICreateSuperAdminSuccess,
  ICreateSuperAdmin
} from './types';

export const fetchSuperAdminsRequest = ({
  skip,
  limit,
  search,
  successCb,
  failureCb
}: {
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchSuperAdminsSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchSuperAdminsRequest => ({
  type: SUPERADMIN_TYPES.FETCH_SUPERADMINS_REQUEST,
  skip,
  limit,
  search,
  successCb,
  failureCb
});

export const fetchSuperAdminsSuccess = (payload: IFetchSuperAdminsSuccessPayload): IFetchSuperAdminsSuccess => ({
  type: SUPERADMIN_TYPES.FETCH_SUPERADMINS_SUCCESS,
  payload
});

export const fetchSuperAdminsFailure = (error: Error): IFetchSuperAdminsFailure => ({
  type: SUPERADMIN_TYPES.FETCH_SUPERADMINS_FAILURE,
  error
});

export const createSuperAdmin = ({
  data,
  successCb,
  failureCb
}: {
  data: ICreateSuperAdmin[];
  successCb?: () => void;
  failureCb?: (error: Error) => void;
}): ICreateSuperAdminReq => ({
  type: SUPERADMIN_TYPES.CREATE_SUPER_ADMIN_REQUEST,
  data,
  successCb,
  failureCb
});

export const createSuperAdminFail = (error: Error): ICreateSuperAdminFail => ({
  type: SUPERADMIN_TYPES.CREATE_SUPER_ADMIN_FAILURE,
  error
});

export const createSuperAdminSuccess = (): ICreateSuperAdminSuccess => ({
  type: SUPERADMIN_TYPES.CREATE_SUPER_ADMIN_SUCCESS
});
