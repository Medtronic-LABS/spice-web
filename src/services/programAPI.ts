import axios from 'axios';
import { IUpdateProgramDetails, ICreateProgramReqPayload, IFetchPayload } from '../store/program/types';

export const fetchProgramList = (parms: IFetchPayload) => {
  const { limit, skip, search, ...data } = parms;
  return axios({
    method: 'POST',
    url: '/program/list',
    data: {
      ...data,
      limit: parms.limit,
      skip: parms.skip,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });
};

export const saveProgram = (data: ICreateProgramReqPayload) =>
  axios({
    method: 'POST',
    url: '/program/create',
    data
  });

export const fetchProgramDetails = (data: { tenant_id: string; _id: string }) =>
  axios({
    method: 'POST',
    url: '/program/details',
    data
  });

export const updateProgramDetails = (data: IUpdateProgramDetails) =>
  axios({
    method: 'POST',
    url: '/program/update',
    data
  });

export const deletProgram = (id: string, tenantId: string, regionTenantId: string) =>
  axios({
    method: 'POST',
    url: '/program/remove',
    data: { _id: id, tenant_id: tenantId, region_tenant_id: regionTenantId }
  });
