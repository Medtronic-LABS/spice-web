import type { AppConfig } from '../../deploy/config/AppConfig';

/**
 * Keep in sync with deploy/config/config.schema.json's `required` array. That schema
 * validates what's committed to deploy/config/*.json; this validates what the server
 * actually served at /config.json, which can differ (a bad deploy, a stale CDN response).
 */
const REQUIRED_CONFIG_KEYS: Array<keyof AppConfig> = ['REACT_APP_BASE_URL', 'REACT_APP_PASSWORD_HASH_KEY'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Fetches the per-environment runtime config before anything else runs, so the same build
 * gets promoted dev -> QA -> training -> prod and only this file differs (UHIS-2648/2649).
 * Validates the required keys are present so a partial or malformed config.json fails loudly
 * here - surfacing as ConfigLoadError - instead of silently booting with
 * axios.defaults.baseURL = undefined and failing later with a confusing error.
 */
export const loadRuntimeConfig = async (): Promise<void> => {
  const response = await fetch('/config.json', { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`/config.json request failed with status ${response.status}`);
  }

  const config: unknown = await response.json();

  if (!isRecord(config)) {
    throw new Error('/config.json did not return a JSON object');
  }

  const missingKeys = REQUIRED_CONFIG_KEYS.filter(
    (key) => typeof config[key] !== 'string' || (config[key] as string).trim() === ''
  );

  if (missingKeys.length > 0) {
    throw new Error(`/config.json is missing required key(s): ${missingKeys.join(', ')}`);
  }

  window.__APP_CONFIG__ = config as Record<string, string | undefined>;
};
