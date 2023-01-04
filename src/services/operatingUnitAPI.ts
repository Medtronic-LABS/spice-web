import axios from 'axios';
import {
  IDeleteOperatingUnitAdminRequest,
  IFetchOperatingUnitAdminsRequest,
  IFetchOperatingUnitByIdRequest,
  IOperatingUnitFormData,
  IOuAdminApiData
} from '../store/operatingUnit/types';

export const fetchOperatingUnitDashboardList = (
  tenantId: string,
  limit: number | null,
  skip: number,
  sort: string,
  searchTerm?: string
) =>
  axios({
    method: 'POST',
    url: '/admin-service/operating-unit/list',
    data: {
      limit,
      skip,
      sort,
      tenant_id: tenantId,
      searchTerm: searchTerm || ''
    }
  });

export const getOperatingUnitDetails = (data: { tenantId: string; id: string }) =>
  axios({
    url: '/admin-service/operating-unit/details',
    method: 'POST',
    data
  });

export const fetchOperatingUnitList = (tenantId: string, limit?: number | null, skip?: number, searchName?: string) =>
  axios({
    method: 'POST',
    url: '/admin-service/operating-unit/operating-unit-list',
    data: {
      tenantId,
      limit,
      skip,
      searchTerm: searchName || ''
    }
  });

export const createOperatingUnit = (data: IOperatingUnitFormData) => {
  const bodyFormData = new FormData();
  bodyFormData.append('data', JSON.stringify(data));
  return axios({
    method: 'POST',
    url: '/operating-unit/create',
    data: bodyFormData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const updateOperatingUnit = (data: Omit<IOperatingUnitFormData, 'users' | 'parent_organization_id'>) => {
  const bodyFormData = new FormData();
  bodyFormData.append('data', JSON.stringify(data));
  return axios({
    method: 'POST',
    url: '/operating-unit/update',
    data: bodyFormData,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const createOperatingUnitAdmin = (data: IOuAdminApiData) =>
  axios({
    method: 'POST',
    url: '/admin-service/operating-unit/add-user',
    data
  });

export const updateOperatingUnitAdmin = (data: IOuAdminApiData) =>
  axios({
    method: 'POST',
    url: '/operating-unit/update-user',
    data
  });

export const deleteOperatingUnitAdmin = (data: IDeleteOperatingUnitAdminRequest['payload']) =>
  axios({
    method: 'POST',
    url: '/operating-unit/remove-user',
    data
  });

export const fetchOperatingUnitById = (data: IFetchOperatingUnitByIdRequest['payload']) =>
  axios({
    method: 'POST',
    url: '/operating-unit/details',
    data: { ...data, is_user_not_required: true }
  });

export const fetchOperatingUnitAdmins = (data: IFetchOperatingUnitAdminsRequest['payload']) =>
  axios({
    method: 'POST',
    url: '/operating-unit/admin-users',
    data: { ...data, tenant_id: data.tenant_id, searchName: data.searchName }
  });

export const fetchOperatingUnitForDropdown = (params: { tenantId: string }) =>
  axios({
    method: 'POST',
    url: '/operating-unit-list',
    data: {
      tenant_id: params.tenantId,
      is_paginated: false
    }
  });
