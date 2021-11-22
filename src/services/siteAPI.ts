import axios from 'axios';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ISitePayload
} from '../store/site/types';

export const fetchSiteList = (parms: IFetchSiteListRequest) =>
  axios({
    method: 'POST',
    url: '/site/list',
    data: {
      limit: parms.limit,
      skip: parms.skip,
      tenant_id: parms.tenantId,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });

export const fetchSiteAccount = (parms: IFetchAcccountDropdownRequest) =>
  axios({
    method: 'POST',
    url: '/account-list',
    data: {
      tenant_id: parms.tenantId
    }
  });

export const fetchSiteCounty = () =>
  axios({
    method: 'GET',
    url: '/forms/county'
  });

export const fetchSiteOperatingUnit = (parms: IFetchOperatingUnitDropdownRequest) =>
  axios({
    method: 'POST',
    url: '/operating-unit-list',
    data: {
      tenant_id: parms.tenantId
    }
  });

export const createSite = (data: ISitePayload) =>
  axios({
    method: 'POST',
    url: '/site/create',
    data
  });

export const fetchSiteSummary = (tenantId: string, id: string) =>
  axios({
    method: 'POST',
    url: '/site/details',
    data: {
      tenant_id: tenantId,
      _id: id
    }
  });

export const fetchSiteUsers = ({ searchParams, tenant_id, limit = 'all', skip = 0 }: { [key: string]: any }) => {
  return axios({
    method: 'POST',
    url: '/site/users',
    data: {
      tenant_id,
      limit,
      skip,
      ...(searchParams ? { searchName: searchParams } : {})
    }
  });
};
