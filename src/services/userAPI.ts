import axios from 'axios';
import { constructUrl } from '../utils/constructURL';
import { ISearch } from '../typings/global';
import { IFetchUserByIdRequest, IUserDetail } from '../store/user/types';

export const login = (username: string, password: string) => {
  const data = new FormData();
  data.append('username', username);
  data.append('password', password);
  return axios({
    method: 'POST',
    url: '/auth-service/session',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const logout = () =>
  axios({
    method: 'POST',
    url: '/logout'
  });

export const forgotPassword = (reqObj: object) =>
  axios({
    method: 'post',
    url: '/user/forgot-password',
    data: reqObj
  });

export const resetPasswordReq = (data: { email: string; password: string }, token: string) =>
  axios({
    method: 'put',
    url: `/user/password-reset/${token}`,
    data: {
      ...data
    }
  });

export const changePasswordReq = (data: { user: string; newPassword: string; tenant_id: string }) =>
  axios({
    method: 'POST',
    url: `/user/change-password`,
    data: {
      ...data
    }
  });

export const getUsername = (token: string) =>
  axios({
    method: 'get',
    url: `/verify-set-password/${token}`
  });

export const createPassword = (data: { password: string }, id: string) =>
  axios({
    method: 'put',
    url: `/user/set-password/${id}`,
    data: {
      password: data.password
    }
  });

export const fetchTimezoneList = () =>
  axios({
    method: 'GET',
    url: '/forms/timezone?$limit=null'
  });

export const fetchUser = ({ searchParams, tenant_id, limit = 'all', skip = 0 }: { [key: string]: any }) => {
  let searchArray: ISearch[] = [];
  if (searchParams) {
    searchArray = [
      { field: 'email', value: searchParams },
      { field: 'first_name', value: searchParams },
      { field: 'last_name', value: searchParams }
    ];
  }
  return axios({
    method: 'get',
    url: constructUrl({
      resource: '/forms/users',
      query: {
        search: searchArray,
        limit,
        skip,
        filters: `tenant_id=${tenant_id}`
      }
    })
  });
};

export const fetchUserRoles = (userId: string) =>
  axios({
    method: 'get',
    url: `/user/${userId}/get-user-default-roles`
  });

export const fetchLoggedInUser = () =>
  axios({
    method: 'get',
    url: `/logged-in-user?is_roles_required=true`
  });

export const getDefaultRoles = () =>
  axios({
    method: 'get',
    url: '/role/default-roles'
  });

export const fetchUserByEmail = (email: string, parentOrgId?: string, ignoreTenantId?: string) =>
  axios({
    method: 'POST',
    url: 'validate-user',
    data: {
      email,
      parent_organization_id: parentOrgId,
      ignore_tenant: ignoreTenantId
    }
  });

export const fetchUserById = ({ tenant_id, _id, is_role_required }: IFetchUserByIdRequest['payload']) =>
  axios({
    url: '/user-details',
    method: 'POST',
    data: {
      _id,
      tenant_id,
      is_role_required
    }
  });

export const updateUser = (payload: IUserDetail) =>
  axios({
    method: 'POST',
    url: 'user/update',
    data: payload
  });

export const fetchCountryList = () =>
  axios({
    method: 'GET',
    url: '/forms/country?$limit=null&is_tenant_not_required=true&is_active=true'
  });

export const fetchLockedUsers = (tenantId: string, skip: number, limit: number | null, search?: string) =>
  axios({
    method: 'POST',
    url: 'user/locked-users',
    data: {
      tenant_id: tenantId,
      skip,
      limit,
      ...(search ? { searchName: search } : {})
    }
  });

export const unlockUsers = (_id: string) =>
  axios({
    method: 'POST',
    url: 'user/unlock',
    data: { _id }
  });
