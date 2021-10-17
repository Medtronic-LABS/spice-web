import axios from 'axios';
import { IRegionPayload } from '../store/region/types';

export const fetchRegions = (
  limit: number | null,
  skip: number,
  sort: string,
  search?: string
) =>
  axios({
    method: 'POST',
    url: '/region/list',
    data: {
      limit,
      skip,
      sort,
      ...(search ? { searchName: search } : {})
    }
  });

export const createRegion = (data: IRegionPayload) =>
  axios({
    method: 'POST',
    url: '/region/create',
    data
  });

export const getRegionDetail = (data: { tenant_id: string}) => axios({
  url: '/region/details',
  method: 'POST',
  data
});
