import axios from 'axios';

export const fetchAccounts = (tenantId: string, skip: number, limit: number | null, sort: string, search?: string) =>
  axios({
    method: 'POST',
    url: '/account-list',
    data: {
      tenant_id: tenantId,
      skip,
      limit,
      sort,
      ...(search ? { searchName: search } : {})
    }
  });
