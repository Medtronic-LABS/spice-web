import type { AppConfig } from '../../deploy/config/AppConfig';

type NodeEnv = 'development' | 'production' | 'test';

/**
 * Deployment values (REACT_APP_*) come from window.__APP_CONFIG__, fetched once at
 * bootstrap (see src/index.tsx) from /config.json - the same build is promoted across
 * every environment and only that file differs. The process.env fallback is never hit in
 * a real browser (no `process` global there); it exists so Jest specs that set
 * process.env.REACT_APP_* directly keep working without mocking window.__APP_CONFIG__.
 * `key` is typed against AppConfig so a typo in a key name is caught at compile time.
 */
const readEnv = (key: keyof AppConfig): string | undefined => {
  if (typeof window !== 'undefined' && window.__APP_CONFIG__?.[key] !== undefined) {
    return window.__APP_CONFIG__[key];
  }

  if (typeof process !== 'undefined') {
    return process.env[key];
  }

  return undefined;
};

const readNumericEnv = (key: keyof AppConfig, fallback: number): number => {
  const value = Number(readEnv(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

/**
 * Reads a boolean feature flag. Only the exact string 'true' (case-insensitive, trimmed) enables a
 * flag, so a missing, empty or malformed value always falls back - matching the backend defaults.
 */
const readBooleanEnv = (key: keyof AppConfig, fallback = false): boolean => {
  const value = readEnv(key);

  if (value === undefined || value.trim() === '') {
    return fallback;
  }

  return value.trim().toLowerCase() === 'true';
};

/** Parses 'a=b,c=d' into a map; entries without both a name and a value are ignored. */
const readMapEnv = (key: keyof AppConfig): Record<string, string> =>
  Object.fromEntries(
    (readEnv(key) ?? '')
      .split(',')
      .map((entry) => entry.split('=').map((part) => part.trim()))
      .filter(([name, value]) => name && value)
  );

const isLocalHostname = (hostname?: string): boolean => hostname === 'localhost' || hostname === '127.0.0.1';

const parseUrl = (value?: string): URL | undefined => {
  if (!value || !URL.canParse(value)) {
    return undefined;
  }

  return new URL(value);
};

const shouldUseProxyBaseUrl = (baseUrl?: string): boolean => {
  if (globalThis.window === undefined || !isLocalHostname(globalThis.window.location.hostname)) {
    return false;
  }

  return Boolean(parseUrl(baseUrl));
};

export const appEnv = {
  /**
   * Build mode, not deployment config: identical for every promoted environment (always
   * "production" for a `vite build`), so this intentionally reads the build-time constant
   * directly instead of going through the runtime config.
   */
  get nodeEnv(): NodeEnv {
    const nodeEnv = process.env.NODE_ENV;
    return nodeEnv === 'production' || nodeEnv === 'test' ? nodeEnv : 'development';
  },
  get publicUrl(): string {
    return process.env.PUBLIC_URL || '';
  },
  get baseUrl(): string | undefined {
    return readEnv('REACT_APP_BASE_URL');
  },
  get apiBaseUrl(): string | undefined {
    return this.nodeEnv === 'development' || shouldUseProxyBaseUrl(this.baseUrl) ? '/' : this.baseUrl;
  },
  get cfrWebUrl(): string | undefined {
    return readEnv('REACT_APP_CFR_WEB_URL');
  },
  get insightWebUrl(): string | undefined {
    return readEnv('REACT_APP_INSIGHT_WEB_URL');
  },
  /** Commit link on the Info page, with {repo} and {commit} placeholders. Unset means no link. */
  get commitUrlTemplate(): string | undefined {
    return readEnv('REACT_APP_COMMIT_URL_TEMPLATE')?.trim() || undefined;
  },
  /** Service name to repository name, overriding the built-in names on the Info page. */
  get repoNames(): Record<string, string> {
    return readMapEnv('REACT_APP_REPO_NAMES');
  },
  /** Service name to actuator path name, for deployments where the two differ. */
  get serviceAliases(): Record<string, string> {
    return readMapEnv('REACT_APP_SERVICE_ALIASES');
  },
  get passwordHashKey(): string | undefined {
    return readEnv('REACT_APP_PASSWORD_HASH_KEY');
  },
  get googleAnalyticsTrackingId(): string | undefined {
    return readEnv('REACT_APP_GA_TRACKING_ID');
  },
  get organizationSuccessDelayTime(): number {
    return readNumericEnv('REACT_APP_ORG_SUCCESS_DELAY_TIME', 1000);
  },
  /**
   * Mirrors the user-service DEVICE_BINDING_ENABLED flag (UHIS-3229) and gates the device whitelist
   * screen, the user list mobile device action and the WHITELIST_DEVICE side menu entry. This is a
   * visibility control only - enforcement stays in DeviceBindingService and the SU_SA role checks.
   * Read from the runtime config, so toggling it is a config change and a promote, not a rebuild.
   * Defaults to false.
   */
  get deviceBindingEnabled(): boolean {
    return readBooleanEnv('REACT_APP_DEVICE_BINDING_ENABLED', false);
  },
};
