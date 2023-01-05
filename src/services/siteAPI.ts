import axios from 'axios';

import { constructUrl } from '../utils/constructURL';
import {
  IFetchSiteListRequest,
  ISiteUserPayLoad,
  IFetchSiteUserListRequest,
  IDeleteUserSuccessPayload,
  ICreateSiteRequestPayload,
  ISiteUpdateReqPayload
} from '../store/site/types';

export const fetchSiteList = (parms: IFetchSiteListRequest) =>
  axios({
    method: 'POST',
    url: 'admin-service/site/list',
    data: {
      limit: parms.limit,
      skip: parms.skip,
      tenantId: parms.tenantId,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });

export const fetchSiteCounty = (countryId: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/county',
      query: {
        limit: 'all',
        filters: `country=${countryId}&is_tenant_not_required=true`
      }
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

export const fetchSiteSummary = (tenantId: string, id: number) =>
  axios({
    method: 'POST',
    url: '/admin-service/site/details',
    data: {
      tenantId,
      id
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
    url: 'admin-service/site/add-user',
    data: {
      ...data.user,
      roles: [{ name: data.user.roleName }],
      tenantId: data.tenantId
    }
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

export const getSitesForDropdown = (parms: { tenantId: string }) =>
  axios({
    method: 'POST',
    url: 'admin-service/site/list',
    data: {
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });
