import axios from 'axios';

export const fetchOperatingUnitDashboardList = (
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

export const getOperatingUnitDetails = (data: { tenant_id: string; _id: string }) =>
  axios({
    url: '/operating-unit/details',
    method: 'POST',
    data
  });

export const fetchOperatingUnitList = (tenantId: string, limit?: number | null, skip?: number, searchName?: string) =>
  axios({
    method: 'POST',
    url: '/operating-unit-list',
    data: {
      tenant_id: tenantId,
      limit,
      skip,
      searchName
    }
  });
