import axios from 'axios';
import { IFetchPayload } from '../store/program/types';
import { ICreateProgramReqPayload } from '../store/program/types';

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
