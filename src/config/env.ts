type NodeEnv = 'development' | 'production' | 'test';

const readEnv = (key: string): string | undefined => {
  if (typeof __APP_ENV__ !== 'undefined' && __APP_ENV__[key] !== undefined) {
    return __APP_ENV__[key];
  }

  if (typeof process !== 'undefined') {
    return process.env[key];
  }

  return undefined;
};

const readNumericEnv = (key: string, fallback: number): number => {
  const value = Number(readEnv(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

/**
 * Reads a boolean feature flag. Only the exact string 'true' (case-insensitive, trimmed) enables a
 * flag, so a missing, empty or malformed value always falls back - matching the backend defaults.
 */
const readBooleanEnv = (key: string, fallback = false): boolean => {
  const value = readEnv(key);

  if (value === undefined || value.trim() === '') {
    return fallback;
  }

  return value.trim().toLowerCase() === 'true';
};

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
  get nodeEnv(): NodeEnv {
    const nodeEnv = readEnv('NODE_ENV');
    return nodeEnv === 'production' || nodeEnv === 'test' ? nodeEnv : 'development';
  },
  get publicUrl(): string {
    return readEnv('PUBLIC_URL') || '';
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
   * Baked in at build time, so toggling it needs a rebuild. Defaults to false.
   */
  get deviceBindingEnabled(): boolean {
    return readBooleanEnv('REACT_APP_DEVICE_BINDING_ENABLED', false);
  },
};
