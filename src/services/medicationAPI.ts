import axios from 'axios';

export const getMedicationList = (
  skip: number,
  limit: number | null,
  tenant_id: string,
  country_id: string,
  search?: string
) =>
  axios({
    url: '/medication/list',
    method: 'POST',
    data: {
      tenant_id,
      country_id,
      limit,
      skip,
      sortField: 'medication',
      sortOrder: -1,
      ...(search ? { searchTerm: search } : {})
    }
  });
