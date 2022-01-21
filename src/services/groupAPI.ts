import axios from 'axios';
import { IFetchPayload } from '../store/group/types';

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
