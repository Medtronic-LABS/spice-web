/**
 * Typed shape of the runtime config fetched from /config.json (UHIS-2648/2649). Keep in
 * sync with config.schema.json and the keys src/config/env.ts's appEnv reads.
 */
export interface AppConfig {
  REACT_APP_BASE_URL: string;
  REACT_APP_PASSWORD_HASH_KEY: string;
  REACT_APP_CFR_WEB_URL?: string;
  REACT_APP_INSIGHT_WEB_URL?: string;
  REACT_APP_GA_TRACKING_ID?: string;
  REACT_APP_ORG_SUCCESS_DELAY_TIME?: string;
  REACT_APP_DEVICE_BINDING_ENABLED?: string;
  REACT_APP_COMMIT_URL_TEMPLATE?: string;
  REACT_APP_REPO_NAMES?: string;
  REACT_APP_SERVICE_ALIASES?: string;
}
