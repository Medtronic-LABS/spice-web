import * as SUPERADMIN_TYPES from './actionTypes';
import {
  IFetchSuperAdminsRequest,
  IFetchSuperAdminsSuccess,
  IFetchSuperAdminsFailure,
  IFetchSuperAdminsSuccessPayload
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
