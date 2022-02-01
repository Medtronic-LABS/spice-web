import axios from 'axios';
import { constructUrl } from '../utils/constructURL';
import { IDeleteGroupRequestPayload, IFetchPayload } from '../store/group/types';

export const fetchGroupList = (parms: IFetchPayload) => {
  const { limit, skip, search, ...data } = parms;
  return axios({
    method: 'POST',
    url: '/group/list',
    data: {
      ...data,
      limit: parms.limit,
      skip: parms.skip,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });
};

export const fetchSite = (parms: any) =>
  axios({
    method: 'POST',
    url: '/site/list',
    data: {
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });

export const fetchAccount = (parms: any) =>
  axios({
    method: 'POST',
    url: '/account-list',
    data: {
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });

export const fetchOperatingUnit = (parms: any) =>
  axios({
    method: 'POST',
    url: '/operating-unit-list',
    data: {
      tenant_id: parms.tenantId,
      is_paginated: false
    }
  });

export const fetchLanguage = () =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/culture',
      query: { limit: 'all', filters: 'is_tenant_not_required=true' }
    })
  });

export const createGroup = (data: any) =>
  axios({
    method: 'POST',
    url: '/group/create',
    data
  });

export const deleteGroup = (data: IDeleteGroupRequestPayload) =>
  axios({
    method: 'POST',
    url: '/group/remove',
    data
  });
