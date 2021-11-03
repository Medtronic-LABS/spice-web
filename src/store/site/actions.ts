import * as SITE_LIST_TYPES from './actionTypes';
import {
  IFetchSiteListFailure,
  IFetchSiteListRequest,
  IFetchSiteListSuccess,
  IFetchSiteListSuccessPayload
} from '../site/types';

export const fetchSiteListRequest = ({
  tenantId,
  skip,
  limit,
  search,
  successCb,
  failureCb
}: {
  tenantId: string;
  skip: number;
  limit: number | null;
  search?: string;
  successCb?: (payload: IFetchSiteListSuccessPayload) => void;
  failureCb?: (error: Error) => void;
}): IFetchSiteListRequest => ({
  type: SITE_LIST_TYPES.FETCH_SITE_LIST_REQUEST,
  skip,
  limit,
  tenantId,
  search,
  successCb,
  failureCb
});

export const fetchSiteListSuccess = (payload: IFetchSiteListSuccessPayload): IFetchSiteListSuccess => ({
  type: SITE_LIST_TYPES.FETCH_SITE_LIST_SUCCESS,
  payload
});

export const fetchSiteListFailure = (error: Error): IFetchSiteListFailure => ({
  type: SITE_LIST_TYPES.FETCH_SITE_LIST_FAILURE,
  error
});
