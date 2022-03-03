import axios from 'axios';
import {
  IFetchPayload,
  IDeleteGroupRequestPayload,
  IFetchGroupDetailPayload,
  IUpdateGroupRequestPayload
} from '../store/group/types';
import { constructUrl } from '../utils/constructURL';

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

export const fetchGroupDetails = (data: IFetchGroupDetailPayload) =>
  axios({
    url: '/group/details',
    method: 'POST',
    data
  });

export const updateGroupDetails = (data: IUpdateGroupRequestPayload) =>
  axios({
    url: '/group/update',
    method: 'POST',
    data
  });
