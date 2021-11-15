import axios from 'axios';
import { IAccountPayload } from '../store/account/types';

export const fetchAccounts = (tenantId: string, skip: number, limit: number | null, sort: string, search?: string) =>
  axios({
    method: 'POST',
    url: '/account-list',
    data: {
      tenant_id: tenantId,
      skip,
      limit,
      sort,
      ...(search ? { searchName: search } : {})
    }
  });

export const createAccount = (data: IAccountPayload) => {
  const bodyFormData = new FormData();
  bodyFormData.append('data', JSON.stringify(data));
  return axios({
    method: 'POST',
    url: '/account/create',
    data: bodyFormData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const fetchAccountDetails = (data: { tenant_id: string; _id: string }) =>
  axios({
    method: 'POST',
    url: '/account/details',
    data
  });

export const fetchDashboardAccounts = (data: { skip: number; limit: number; tenantId: string; searchName: string }) =>
  axios({
    method: 'POST',
    url: '/account/list',
    data
  });
