import axios from 'axios';
import { constructUrl } from '../utils/constructURL';

export const fetchSuperAdmins = (limit: number = 10, skip: number, search?: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/user/super-admin',
      query: {
        limit,
        skip,
        search: search
          ? [
              { field: 'first_name', value: search },
              { field: 'last_name', value: search }
            ]
          : undefined
      }
    })
  });

export const createSuperAdmin = (data: any) =>
  axios({
    method: 'POST',
    url: '/user/super-admin',
    data
  });
