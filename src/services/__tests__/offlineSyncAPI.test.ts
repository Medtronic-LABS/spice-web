import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { fetchFailedSyncList } from '../offlineSyncAPI';

describe('Offline sync APIs', () => {
  let mockAxios: any;

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
  });

  afterEach(() => {
    mockAxios.restore();
  });

  it('fetchFailedSyncList sends a GET request to /offline-service/offline-sync/failed with the given params', async () => {
    const params = { sinceDays: 7, type: 'Household', category: 'TRANSIENT', skip: 0, limit: 100 };
    const responseData = { data: [{ id: 1 }], totalCount: 1 };
    mockAxios.onGet('/offline-service/offline-sync/failed').reply((config: any) => {
      expect(config.params).toEqual(params);
      return [200, responseData];
    });

    const response = await fetchFailedSyncList(params);

    expect(response.data).toEqual(responseData);
  });
});
