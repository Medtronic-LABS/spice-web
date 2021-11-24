import axios from 'axios';
import { ICreateSuperAdmin, IDeleteSuperAdminPayload, ISuperAdminFormValues } from '../store/superAdmin/types';
import { constructUrl } from '../utils/constructURL';

export const fetchSuperAdmins = (limit: number = 10, pageNo: number, search?: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/user/super-admin',
      query: {
        limit,
        pageNo,
        search: search
          ? [
              { field: 'first_name', value: search },
              { field: 'last_name', value: search }
            ]
          : undefined
      }
    })
  });

export const createSuperAdmin = (data: ICreateSuperAdmin[]) =>
  axios({
    method: 'POST',
    url: '/user/super-admin',
    data
  });

export const deleteSuperAdmin = (data: IDeleteSuperAdminPayload, id: string) =>
  axios({
    url: `/user/super-admin/${id}`,
    method: 'PUT',
    data
  });

export const updateSuperAdmin = (data: ISuperAdminFormValues, id: string) =>
  axios({
    url: `/user/super-admin/${id}`,
    method: 'PUT',
    data
  });

export const fetchSuperAdmin = (id: string) =>
  axios({
    url: `/user/super-admin/${id}`,
    method: 'GET'
  });
