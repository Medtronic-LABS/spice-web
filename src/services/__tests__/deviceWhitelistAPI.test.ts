import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { createDeviceWhitelist, fetchDeviceWhitelist, updateDeviceWhitelistStatus } from '../deviceWhitelistAPI';

describe('Device whitelist APIs', () => {
  let mockAxios: any;

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
  });

  afterEach(() => {
    mockAxios.restore();
  });

  it('fetchDeviceWhitelist sends a GET request to /user-service/user/device-whitelist with the given params', async () => {
    const params = { search: 'qa', active: true, page: 0, size: 10 };
    const responseData = { entityList: [{ id: 1 }], totalCount: 1 };
    mockAxios.onGet('/user-service/user/device-whitelist').reply((config: any) => {
      expect(config.params).toEqual(params);
      return [200, responseData];
    });

    const response = await fetchDeviceWhitelist(params);

    expect(response.data).toEqual(responseData);
  });

  it('createDeviceWhitelist sends a POST request to /user-service/user/device-whitelist with the body', async () => {
    const payload = { deviceId: 'qa-device', description: 'QA' };
    mockAxios.onPost('/user-service/user/device-whitelist').reply((config: any) => {
      expect(JSON.parse(config.data)).toEqual(payload);
      return [201, { entity: { id: 1, ...payload, active: true } }];
    });

    const response = await createDeviceWhitelist(payload);

    expect(response.data.entity.id).toBe(1);
  });

  it('updateDeviceWhitelistStatus sends a PUT request to /user-service/user/device-whitelist/{id} with only active', async () => {
    mockAxios.onPut('/user-service/user/device-whitelist/5').reply((config: any) => {
      expect(JSON.parse(config.data)).toEqual({ active: false });
      return [200, { entity: { id: 5, active: false } }];
    });

    const response = await updateDeviceWhitelistStatus({ id: 5, active: false });

    expect(response.data.entity.active).toBe(false);
  });
});
