import axios from 'axios';
import { IFetchSiteListRequest } from '../store/site/types';

export const fetchSiteList = (parms: IFetchSiteListRequest) =>
  axios({
    method: 'POST',
    url: '/site/list',
    data: {
      limit: parms.limit,
      skip: parms.skip,
      tenant_id: parms.tenantId,
      ...(parms.search ? { searchName: parms.search } : {})
    }
  });
