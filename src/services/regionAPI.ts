import axios from 'axios';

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
