import axios from 'axios';

import { constructUrl } from '../utils/constructURL';
import {
  IFetchSiteListRequest,
  IFetchAcccountDropdownRequest,
  IFetchOperatingUnitDropdownRequest,
  ISiteUserPayLoad,
  IFetchSiteUserListRequest,
  IDeleteUserSuccessPayload,
  ICreateSiteRequestPayload,
  ISiteUpdateReqPayload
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
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });

export const fetchSiteCounty = () =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/county',
      query: { limit: 'all', filters: 'is_tenant_not_required=true' }
    })
  });

export const fetchSubCounty = (countyId: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/subcounty',
      query: {
        limit: 'all',
        filters: `county=${countyId}&is_tenant_not_required=true`
      }
    })
  });

export const fetchSiteOperatingUnit = (parms: IFetchOperatingUnitDropdownRequest) =>
  axios({
    method: 'POST',
    url: '/operating-unit-list',
    data: {
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });

export const fetchSiteCulture = () =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/culture',
      query: { limit: 'all', filters: 'is_tenant_not_required=true' }
    })
  });

export const createSite = (data: ICreateSiteRequestPayload) =>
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
export const updateSiteDetails = (data: ISiteUpdateReqPayload) =>
  axios({
    method: 'POST',
    url: '/site/update',
    data
  });

export const addSiteUser = (data: ISiteUserPayLoad) =>
  axios({
    method: 'POST',
    url: 'site/add-user',
    data
  });

export const updateSiteUser = (data: ISiteUserPayLoad) =>
  axios({
    method: 'POST',
    url: '/site/update-user',
    data
  });

export const fetchSiteUserList = (parms: IFetchSiteUserListRequest) =>
  axios({
    method: 'POST',
    url: '/site/admin-users',
    data: {
      limit: parms.limit,
      skip: parms.skip,
      tenant_id: parms.tenantId,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });

export const deleteSiteUser = (data: IDeleteUserSuccessPayload) =>
  axios({
    url: '/site/remove-user',
    method: 'POST',
    data
  });

export const listCities = (searchStr: string) =>
  axios({
    method: 'post',
    url: '/list-cities',
    data: {
      searchText: searchStr
    }
  });

export const getCoordinates = (locationId: string) =>
  axios({
    url: '/get-city-coordinates',
    method: 'post',
    data: {
      locationId
    }
  });
