import { appEnv } from '../env';

describe('appEnv / readEnv precedence', () => {
  beforeEach(() => {
    delete (window as { __APP_CONFIG__?: unknown }).__APP_CONFIG__;
    delete process.env.REACT_APP_BASE_URL;
  });

  it('reads from window.__APP_CONFIG__ when present, even if process.env also has the key', () => {
    window.__APP_CONFIG__ = { REACT_APP_BASE_URL: 'https://from-config.example.com' };
    process.env.REACT_APP_BASE_URL = 'https://from-process-env.example.com';

    expect(appEnv.baseUrl).toBe('https://from-config.example.com');
  });

  it('falls back to process.env when window.__APP_CONFIG__ was never set (Jest specs rely on this)', () => {
    process.env.REACT_APP_BASE_URL = 'https://from-process-env.example.com';

    expect(appEnv.baseUrl).toBe('https://from-process-env.example.com');
  });

  it('falls back to process.env when the key is absent from window.__APP_CONFIG__', () => {
    window.__APP_CONFIG__ = {};
    process.env.REACT_APP_BASE_URL = 'https://from-process-env.example.com';

    expect(appEnv.baseUrl).toBe('https://from-process-env.example.com');
  });

  it('returns undefined when neither source has the key', () => {
    expect(appEnv.baseUrl).toBeUndefined();
  });

  it('parses name=value lists, ignoring spaces and incomplete entries', () => {
    window.__APP_CONFIG__ = { REACT_APP_SERVICE_ALIASES: ' fhir-mapper = fhirmapper-service ,broken,=x,y=,' };

    expect(appEnv.serviceAliases).toEqual({ 'fhir-mapper': 'fhirmapper-service' });
    expect(appEnv.repoNames).toEqual({});
  });
});
