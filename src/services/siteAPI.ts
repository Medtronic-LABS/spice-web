import axios from 'axios';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ICreateSitePayload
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
    url: '/operating-unit/operating-unit-list',
    data: {
      tenant_id: parms.tenantId
    }
  });

export const createSite = (data: ICreateSitePayload) =>
  axios({
    method: 'POST',
    url: '/site/create',
    data
  });
