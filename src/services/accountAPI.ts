import axios from 'axios';

export const fetchAccounts = (tenant_id: string, skip: number, limit: number | null, sort: string, search?: string) =>
  axios({
    method: 'POST',
    url: '/account-list',
    data: {
      tenant_id,
      skip,
      limit,
      sort,
      ...(search ? { searchName: search } : {})
    }
  });
