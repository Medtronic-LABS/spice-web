import { loadRuntimeConfig } from '../loadRuntimeConfig';

const VALID_CONFIG = {
  REACT_APP_BASE_URL: 'https://api.example.com',
  REACT_APP_PASSWORD_HASH_KEY: 'some-key',
};

const jsonResponse = (body: unknown, ok = true) => ({
  ok,
  status: ok ? 200 : 500,
  json: async () => body,
});

describe('loadRuntimeConfig', () => {
  const mockFetch = jest.fn();

  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
    delete (window as { __APP_CONFIG__?: unknown }).__APP_CONFIG__;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sets window.__APP_CONFIG__ when the response is a valid, complete config', async () => {
    mockFetch.mockResolvedValue(jsonResponse(VALID_CONFIG));

    await loadRuntimeConfig();

    expect(mockFetch).toHaveBeenCalledWith('/config.json', { cache: 'no-store' });
    expect(window.__APP_CONFIG__).toEqual(VALID_CONFIG);
  });

  it('throws and leaves window.__APP_CONFIG__ unset when the response is not ok', async () => {
    mockFetch.mockResolvedValue(jsonResponse({}, false));

    await expect(loadRuntimeConfig()).rejects.toThrow('/config.json request failed with status 500');
    expect(window.__APP_CONFIG__).toBeUndefined();
  });

  it('throws when the response body is not a JSON object', async () => {
    mockFetch.mockResolvedValue(jsonResponse(['not', 'an', 'object']));

    await expect(loadRuntimeConfig()).rejects.toThrow('/config.json did not return a JSON object');
    expect(window.__APP_CONFIG__).toBeUndefined();
  });

  it('throws naming every missing required key', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ REACT_APP_BASE_URL: 'https://api.example.com' }));

    await expect(loadRuntimeConfig()).rejects.toThrow(
      '/config.json is missing required key(s): REACT_APP_PASSWORD_HASH_KEY'
    );
    expect(window.__APP_CONFIG__).toBeUndefined();
  });

  it('treats a blank required value the same as a missing one', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({ REACT_APP_BASE_URL: 'https://api.example.com', REACT_APP_PASSWORD_HASH_KEY: '   ' })
    );

    await expect(loadRuntimeConfig()).rejects.toThrow(
      '/config.json is missing required key(s): REACT_APP_PASSWORD_HASH_KEY'
    );
  });

  it('propagates a network failure from fetch itself', async () => {
    mockFetch.mockRejectedValue(new Error('network down'));

    await expect(loadRuntimeConfig()).rejects.toThrow('network down');
    expect(window.__APP_CONFIG__).toBeUndefined();
  });
});
