/**
 * Sync health of one offline app user, as returned by GET /offline-service/offline-sync/health/users/{id}.
 * Mirrors the backend's SyncHealthDTO. Counts and times only - request_data is never included.
 */
export type SyncHealthStatus = 'HEALTHY' | 'ATTENTION' | 'STUCK';

export type SyncHealthReason = 'STUCK' | 'FAILED_UPLOADS' | 'NO_RECENT_SYNC' | 'POSSIBLE_REINSTALL';

export interface ISyncHealthStuck {
  since: string;
  checks: number;
}

export interface ISyncHealthDaily {
  /** UTC day, yyyy-mm-dd */
  day: string;
  uploads: number;
  failedUploads: number;
  downloads: number;
  statusChecks: number;
  firstTimeSyncs: number;
}

export interface ISyncHealthDevice {
  deviceId: string;
  appVersion: string | null;
  lastSeen: string;
}

export interface ISyncHealth {
  userId: number;
  username: string;
  roles: string[];
  status: SyncHealthStatus;
  reasons: SyncHealthReason[];
  historyFrom: string;
  lastGoodUpload: string | null;
  lastDownload: string | null;
  failedUploads: number;
  /** The look-back window failedUploads was counted over (days); matches Failed Sync's own sinceDays default/filter. */
  failedUploadsSinceDays: number;
  firstTimeSyncs: number;
  stuck: ISyncHealthStuck | null;
  daily: ISyncHealthDaily[];
  devices: ISyncHealthDevice[];
}
