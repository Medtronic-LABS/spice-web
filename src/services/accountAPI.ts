import axios from 'axios';
import {
  IAccountPayload,
  IAccountInfo,
  IAccountAdmin,
  IAccountDeactivate,
  IFetchAccounts,
  IAccountWorkflowModuleReqPayload,
  IDeleteAccountWorkflowModuleReqPayload,
  IFetchClinicalWorkflowReqPayload
} from '../store/account/types';

export const fetchAccounts = (
  tenantId: number,
  isActive: boolean,
  skip: number,
  limit: number | null,
  search?: string
) =>
  axios({
    method: 'POST',
    url: '/admin-service/account/account-list',
    data: {
      tenantId,
      skip,
      limit,
      is_active: isActive,
      searchTerm: search || ''
    }
  });

export const fetchDeactivatedAccounts = (skip: number, limit: number | null, sort: string, search?: string) =>
  axios({
    method: 'POST',
    url: '/admin-service/account/deactivate-list',
    data: {
      skip,
      limit,
      sort,
      ...(search ? { searchTerm: search } : {}),
      isPaginated: true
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

export const fetchAccountDetails = (data: { tenantId: number; id: number; is_user_not_required?: boolean }) =>
  axios({
    method: 'POST',
    url: '/admin-service/account/details',
    data
  });

export const fetchDashboardAccounts = (data: { skip: number; limit: number; tenantId: string; searchTerm: string }) =>
  axios({
    method: 'POST',
    url: '/admin-service/account/list',
    data
  });

export const updateAccount = (data: IAccountInfo) => {
  const bodyFormData = new FormData();
  bodyFormData.append('data', JSON.stringify(data));
  return axios({
    method: 'POST',
    url: '/account/update',
    data: bodyFormData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const createAccountAdmin = (data: IAccountAdmin) =>
  axios({
    url: '/admin-service/account/add-user',
    method: 'POST',
    data
  });

export const updateAccountAdmin = (data: IAccountAdmin) =>
  axios({
    url: '/admin-service/account/update-user',
    method: 'PUT',
    data
  });

export const deleteAccountAdmin = (data: { tenantId: string; id: string }) =>
  axios({
    url: '/admin-service/account/remove-user',
    method: 'DELETE',
    data
  });

export const activateAccount = (data: { tenantId: number }) =>
  axios({
    url: `/admin-service/account/activate/${data.tenantId}`,
    method: 'GET',
    data
  });

export const deactivateAccount = (data: IAccountDeactivate) => {
  axios({
    url: `/admin-service/account/deactivate/${data.tenantId}`,
    method: 'POST',
    data
  });
};

export const fetchAccountOptions = (regionTenantId: string) =>
  axios({
    method: 'POST',
    url: '/admin-service/account/account-list',
    data: {
      tenantId: regionTenantId,
      skip: 0,
      limit: null,
      searchTerm: ''
    }
  });

export const fetchAccountAdmins = (data: IFetchAccounts) =>
  axios({
    method: 'POST',
    url: '/account/admin-users',
    data: {
      ...data,
      tenant_id: data.tenant_id,
      ...(data.searchName ? { searchName: data.searchName } : {})
    }
  });

export const fetchClinicalWorkflows = (data: IFetchClinicalWorkflowReqPayload) =>
  axios({
    method: 'POST',
    url: '/admin-service/clinical-workflow/list',
    data
  });

export const createAccountWorkflowModule = (data: IAccountWorkflowModuleReqPayload) =>
  axios({
    method: 'POST',
    url: '/admin-service/clinical-workflow/create',
    data
  });

export const updateAccountWorkflowModule = (data: IAccountWorkflowModuleReqPayload) =>
  axios({
    method: 'PUT',
    url: '/admin-service/clinical-workflow/update',
    data
  });

export const deleteAccountWorkflowModule = (data: IDeleteAccountWorkflowModuleReqPayload) =>
  axios({
    method: 'PUT',
    url: `/admin-service/clinical-workflow/remove/${data.id}`
  });
