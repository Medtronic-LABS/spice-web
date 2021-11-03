import axios from 'axios';

export const fetchOperatingUnitList = (
  tenantId: string,
  limit: number | null,
  skip: number,
  sort: string,
  searchTerm?: string
) =>
  axios({
    method: 'POST',
    url: '/operating-unit/list',
    data: {
      limit,
      skip,
      sort,
      tenant_id: tenantId,
      searchTerm
    }
  });
