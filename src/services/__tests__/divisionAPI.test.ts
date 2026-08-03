import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { fetchDivisionList } from '../divisionAPI';

describe('Division API', () => {
  let mockAxios: MockAdapter;

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
  });

  afterEach(() => {
    mockAxios.restore();
  });

  it('fetchDivisionList sends a POST request to /admin-service/division/division-list with correct data', async () => {
    mockAxios.onPost('/admin-service/division/division-list').reply(200, {});

    await fetchDivisionList(1, 10);

    expect(mockAxios.history.post.length).toBe(1);
    expect(mockAxios.history.post[0].url).toBe('/admin-service/division/division-list');
    expect(mockAxios.history.post[0].method).toBe('post');
    expect(JSON.parse(mockAxios.history.post[0].data)).toEqual({
      countryId: 1,
      tenantId: 10
    });
  });
});
