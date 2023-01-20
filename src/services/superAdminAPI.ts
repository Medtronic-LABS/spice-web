import axios from 'axios';
import APPCONSTANTS from '../constants/appConstants';
import { IDeleteSuperAdminPayload, ISuperAdminFormValues } from '../store/superAdmin/types';
import { constructUrl } from '../utils/constructURL';

export const fetchSuperAdmins = (
  pageNo: number,
  limit: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
  search?: string
) =>
  axios({
    method: 'GET',
    url: 'user-service/user/super-admin'
    // url: constructUrl({
    //   resource: '/user/super-admin',
    //   query: {
    //     limit,
    //     pageNo,
    //     search: search
    //       ? [
    //           { field: 'first_name', value: search },
    //           { field: 'email', value: search }
    //         ]
    //       : undefined
    //   }
    // })
  });

export const createSuperAdmin = (data: ISuperAdminFormValues[]) =>
  axios({
    method: 'POST',
    url: '/user/super-admin',
    data
  });

export const deleteSuperAdmin = (data: IDeleteSuperAdminPayload) =>
  axios({
    url: '/user/super-admin/remove',
    method: 'POST',
    data
  });

export const updateSuperAdmin = (data: ISuperAdminFormValues) =>
  axios({
    url: 'user-service/user/super-admin/update',
    method: 'POST',
    data
  });

export const fetchSuperAdmin = (id: string) =>
  axios({
    url: `user-service/user/super-admin/details/${id}`,
    method: 'GET'
  });
