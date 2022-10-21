import { IRequestQuery } from '../typings/global';

interface IUrl {
  resource: string;
  query: IRequestQuery;
}

export const constructUrl = (requestUrl: IUrl) => {
  const { resource, query } = requestUrl;
  const { pageNo, limit, sortField, sortOrder, filters, search, coreFilters } = query;
  let url = `${resource}`;
  let paramAdded = false;
  if (limit) {
    if (limit === 'all') {
      url += `${paramAdded ? '&' : '?'}$limit=null`;
      paramAdded = true;
    }
    if (limit !== 'all' && typeof limit === 'number') {
      url += `${paramAdded ? '&' : '?'}$limit=${limit}&$skip=${pageNo ? limit * pageNo : 0}`;
      paramAdded = true;
    }
  }
  if (sortOrder && sortField) {
    url += `${paramAdded ? '&' : '?'}$sort[${sortField}]=${sortOrder}`;
    paramAdded = true;
  }
  if (search && search.length) {
    for (let idx = 0; idx < search.length; idx++) {
      url += `${paramAdded ? '&' : '?'}$or[${idx}][${search[idx].field}][$search]=${search[idx].value}`;
      paramAdded = true;
    }
  }
  if (coreFilters) {
    url += `${paramAdded ? '&' : '?'}$or[${0}][${coreFilters.field}]`;
    const filterValues = coreFilters.value;
    for (let idx = 0; idx < filterValues.length; idx++) {
      url += `[$in]=${coreFilters.value[idx]}`;
      paramAdded = true;
    }
  }
  if (filters) {
    url += `${paramAdded ? '&' : '?'}${filters}`;
    paramAdded = true;
  }
  return url;
};
