import axios from 'axios';

export const getMedicationList = (
  skip: number,
  limit: number | null,
  tenantId: string,
  countryId: string,
  search?: string
) =>
  axios({
    url: '/medication/list',
    method: 'POST',
    data: {
      tenant_id: tenantId,
      country_id: countryId,
      limit,
      skip,
      sortField: 'medication',
      sortOrder: -1,
      ...(search ? { searchTerm: search } : {})
    }
  });
