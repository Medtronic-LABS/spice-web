import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, generatePath, useParams } from 'react-router-dom';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { FAILED_SYNC_ROLES, PROTECTED_ROUTES } from '../../constants/route';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import { fetchUserSyncHealth } from '../../services/offlineSyncAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import styles from './SyncHealth.module.scss';
import { ISyncHealth, ISyncHealthDaily, SyncHealthReason } from './types';

/** Days of activity drawn in the chart. Older successful rows are archived on the server, so more would read as gaps. */
const CHART_DAYS = 30;
const DAY_MS = 86_400_000;
const BAD_REQUEST = 400;

/**
 * Widens the failedUploads look-back window. Mirrors Failed Sync's own Since Days filter (same ids, same
 * server-side max of 90) so the two screens can only ever be set to windows the other recognises. Null
 * (nothing selected here) takes the server default of 7, same as Failed Sync's unfiltered default.
 */
const SINCE_DAYS_OPTIONS = [
  { id: 15, name: '15 Days' },
  { id: 30, name: '30 Days' },
  { id: 45, name: '45 Days' },
  { id: 90, name: '90 Days' }
];

const formatDateTime = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleString('en-GB', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '-';

/** The most recent of the two times, either of which may be missing. */
const latest = (a?: string | null, b?: string | null): string | null => {
  if (!a || !b) {
    return a || b || null;
  }
  return new Date(a) > new Date(b) ? a : b;
};

const reasonText = (reason: SyncHealthReason, data: ISyncHealth): string => {
  switch (reason) {
    case 'STUCK':
      return `Status checks only since ${formatDateTime(data.stuck?.since)} (${data.stuck?.checks ?? 0} checks), with no records sent or data pulls in between.`;
    case 'FAILED_UPLOADS':
      return `${data.failedUploads} upload(s) failed and have not been recovered.`;
    case 'NO_RECENT_SYNC':
      return 'No successful records sent or data pulls recently.';
    default:
      return 'A first-time sync happened recently, so unsent records on the phone may have been cleared.';
  }
};

const BANNER_TITLE = { STUCK: 'Sync is stuck', ATTENTION: 'Needs attention', HEALTHY: 'Syncing normally' };

const CHART_WIDTH = 640;
const CHART_LEFT = 90;
const CHART_BAR_AREA_HEIGHT = 40;

/** "28 Nov", from a UTC yyyy-mm-dd day. */
const formatDay = (day: string): string =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

interface IChartHover {
  text: string;
  x: number;
  y: number;
}

/**
 * One row of bars, one bar per day. Every day has a full-height transparent hit area that reports the cursor
 * and the day's text to the page's own tooltip, so a day with no bar can still be hovered to read its date
 * and zero. (SVG <title> tooltips are slow and some browsers skip them, so they are not used.)
 */
const renderBars = (
  days: ISyncHealthDaily[],
  pick: (d: ISyncHealthDaily) => number,
  color: string,
  label: string,
  onHover: (hover: IChartHover | null) => void
) => {
  const height = CHART_BAR_AREA_HEIGHT;
  const max = Math.max(1, ...days.map(pick));
  const slot = (CHART_WIDTH - CHART_LEFT) / days.length;
  return (
    <svg
      className={styles.chart}
      viewBox={`0 0 ${CHART_WIDTH} ${height + 12}`}
      width='100%'
      role='img'
      aria-label={label}
    >
      <text x='0' y='14'>
        {label}
      </text>
      <text x='0' y='28'>{`max ${max}/day`}</text>
      {days.map((day, index) => {
        const barHeight = Math.round((pick(day) / max) * (height - 4));
        const x = CHART_LEFT + index * slot;
        return (
          <g key={day.day}>
            <rect
              x={x}
              y={height - barHeight}
              width={Math.max(slot - 2, 1)}
              height={pick(day) ? Math.max(barHeight, 1) : 0}
              fill={color}
            />
            <rect
              x={x}
              y={0}
              width={slot}
              height={height}
              fill='transparent'
              data-testid={`bar-${label}-${day.day}`}
              onMouseMove={(e) =>
                onHover({
                  text: `${formatDay(day.day)}: ${pick(day)} ${label.toLowerCase()}`,
                  x: e.clientX,
                  y: e.clientY
                })
              }
              onMouseLeave={() => onHover(null)}
            />
          </g>
        );
      })}
      <line x1={CHART_LEFT} x2={CHART_WIDTH} y1={height} y2={height} stroke='#e2e0f0' />
    </svg>
  );
};

/** The shared date axis under the three rows: first, middle and last day, lined up with the bars. */
const renderDateAxis = (days: ISyncHealthDaily[]) => {
  const slot = (CHART_WIDTH - CHART_LEFT) / days.length;
  const middle = Math.floor(days.length / 2);
  const ticks: Array<{ index: number; anchor: 'start' | 'middle' | 'end' }> = [
    { index: 0, anchor: 'start' },
    { index: middle, anchor: 'middle' },
    { index: days.length - 1, anchor: 'end' }
  ];
  return (
    <svg className={styles.chart} viewBox={`0 0 ${CHART_WIDTH} 16`} width='100%' role='img' aria-label='Date axis'>
      {ticks.map(({ index, anchor }) => (
        <text
          key={index}
          x={CHART_LEFT + index * slot + (anchor === 'start' ? 0 : anchor === 'middle' ? slot / 2 : slot)}
          y='11'
          textAnchor={anchor}
        >
          {formatDay(days[index].day)}
        </text>
      ))}
    </svg>
  );
};

/**
 * Sync health of one offline app user (SK, PO, FO or CHCP), for support: whether the user is syncing, since
 * when, and what is blocking them. Admin only; the server enforces it too.
 * @returns {React.ReactElement}
 */
const SyncHealth = (): React.ReactElement => {
  const { userId, regionId, tenantId } = useParams<{ userId: string; regionId: string; tenantId: string }>();
  const [data, setData] = useState<ISyncHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [notAppUser, setNotAppUser] = useState(false);
  const [hover, setHover] = useState<IChartHover | null>(null);
  const [sinceDays, setSinceDays] = useState<number | null>(null);
  const history = useHistory();
  const role = useSelector(roleSelector);
  // Only roles allowed into Failed Sync (UHIS-3981) get a link to it. Super Admin keeps this page without one.
  const canOpenFailedSync = !!role && FAILED_SYNC_ROLES.includes(role);

  /**
   * Handles the Since Days filter change. Widening it asks the server to count failedUploads (and the
   * Failed uploads link/label) over a longer window; narrowing it back to no selection returns to the
   * server's own default (7 days).
   */
  const handleFilterChange = (optionIds: number[]) => {
    setSinceDays(optionIds.length ? optionIds[0] : null);
  };

  /**
   * Back to wherever the admin came from (the user list with its page and filters, or Failed Sync). A page
   * opened by its URL has nothing to go back to, so it falls back to the users list of the same region.
   */
  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      history.goBack();
      return;
    }
    history.push(
      generatePath(PROTECTED_ROUTES.userByRegion, { regionId: regionId as string, tenantId: tenantId as string })
    );
  };
  const backButton = (
    <button type='button' className='btn secondary-btn px-1dot125 mb-0dot75' onClick={handleBack}>
      &larr; Back
    </button>
  );

  useEffect(() => {
    setLoading(true);
    setNotAppUser(false);
    fetchUserSyncHealth(Number(userId), sinceDays)
      .then(({ data: body }: { data: ISyncHealth }) => setData(body))
      .catch((e: any) => {
        setData(null);
        if (e?.response?.status === BAD_REQUEST) {
          setNotAppUser(true);
          return;
        }
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.SYNC_HEALTH_FETCH_ERROR));
      })
      .finally(() => setLoading(false));
  }, [userId, sinceDays]);

  /** One entry per UTC day for the last CHART_DAYS, so quiet days show as gaps rather than disappearing. */
  const days = useMemo<ISyncHealthDaily[]>(() => {
    const byDay = new Map((data?.daily ?? []).map((d) => [d.day, d]));
    const today = Date.now();
    return Array.from({ length: CHART_DAYS }, (_, index) => {
      const day = new Date(today - (CHART_DAYS - 1 - index) * DAY_MS).toISOString().slice(0, 10);
      return byDay.get(day) ?? { day, uploads: 0, failedUploads: 0, downloads: 0, statusChecks: 0, firstTimeSyncs: 0 };
    });
  }, [data]);

  const lastGoodSync = data ? latest(data.lastGoodUpload, data.lastDownload) : null;
  const bannerClass = !data
    ? ''
    : data.status === 'STUCK'
      ? styles.stuck
      : data.status === 'ATTENTION'
        ? styles.attention
        : styles.healthy;
  // Carries the resolved window on to Failed Sync, so a page later taught to read it opens pre-scoped to
  // the same rows this count describes. Ignored today - Failed Sync only reads spiceUserId from the URL.
  const failedSyncLink = data
    ? `${generatePath(PROTECTED_ROUTES.failedSync, {
        regionId: regionId as string,
        tenantId: tenantId as string
      })}?spiceUserId=${userId}&sinceDays=${data.failedUploadsSinceDays}`
    : '';

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        {backButton}
        {/*
         * Kept as a single DetailCard/Filter across every state (loading, the not-app-user and fetch-error
         * guards, and the loaded dashboard) rather than one of several differently-shaped returns. The
         * Since Days filter keeps its own ticked option as local state inside Filter, so swapping to a
         * differently-shaped DetailCard while a re-fetch is in flight - as a loading-specific early return
         * would - unmounts it and silently drops the selection the admin just made.
         */}
        <DetailCard
          header={data ? `Sync Health - ${data.username} (${data.roles.join(', ')})` : 'Sync Health'}
          isFilter={true}
          onChange={handleFilterChange}
          onFilterData={[
            {
              id: 1,
              name: 'Since Days',
              key: 'sinceDays',
              isFacility: false,
              isSearchable: false,
              isSingleSelect: true,
              data: SINCE_DAYS_OPTIONS,
              isShow: true
            }
          ]}
        >
          <div className='p-1dot25'>
            {notAppUser ? (
              APPCONSTANTS.SYNC_HEALTH_NOT_APP_USER
            ) : loading || !data ? (
              loading ? 'Loading...' : APPCONSTANTS.SYNC_HEALTH_FETCH_ERROR
            ) : (
              <>
                <div className={`${styles.banner} ${bannerClass}`} data-testid='sync-health-banner'>
                  <h2>{BANNER_TITLE[data.status]}</h2>
                  {data.reasons.length > 0 && (
                    <ul>
                      {data.reasons.map((reason) => (
                        <li key={reason}>{reasonText(reason, data)}</li>
                      ))}
                    </ul>
                  )}
                  {data.status !== 'HEALTHY' && (
                    <div className='mt-0dot5'>
                      Ask the user not to reinstall or clear the app: unsent records on the phone are lost when the
                      app starts fresh.
                    </div>
                  )}
                </div>

                <div className={styles.facts}>
                  <div className={styles.fact}>
                    <div className={styles.label}>Last good sync</div>
                    <div className={styles.value}>{formatDateTime(lastGoodSync)}</div>
                  </div>
                  <div className={styles.fact}>
                    <div className={styles.label}>Last records sent / data pull</div>
                    <div
                      className={styles.value}
                    >{`${formatDateTime(data.lastGoodUpload)} / ${formatDateTime(data.lastDownload)}`}</div>
                  </div>
                  <div className={styles.fact}>
                    <div className={styles.label}>{`Failed uploads (last ${data.failedUploadsSinceDays} days)`}</div>
                    <div className={styles.value}>
                      {data.failedUploads > 0 && canOpenFailedSync ? (
                        <Link to={failedSyncLink} className={styles.factLink}>
                          {data.failedUploads}
                        </Link>
                      ) : (
                        data.failedUploads
                      )}
                    </div>
                  </div>
                  <div className={styles.fact}>
                    <div className={styles.label}>First-time syncs</div>
                    <div className={styles.value}>{data.firstTimeSyncs}</div>
                  </div>
                  <div className={styles.fact}>
                    <div className={styles.label}>App version</div>
                    <div className={styles.value}>{data.devices[0]?.appVersion || '-'}</div>
                  </div>
                  <div className={styles.fact}>
                    <div className={styles.label}>Devices seen</div>
                    <div className={styles.value}>{data.devices.length}</div>
                  </div>
                </div>

                <h3 className='h6'>{`Sync activity, last ${CHART_DAYS} days (UTC)`}</h3>
                {renderBars(days, (d) => d.uploads, '#2514be', 'Records sent', setHover)}
                {renderBars(days, (d) => d.downloads, '#0b7a8a', 'Data pulls', setHover)}
                {renderBars(days, (d) => d.statusChecks, '#c4141f', 'Status checks', setHover)}
                {renderDateAxis(days)}
                {hover && (
                  <div className={styles.tooltip} role='tooltip' style={{ left: hover.x + 12, top: hover.y + 12 }}>
                    {hover.text}
                  </div>
                )}
                <div className={styles.note}>
                  Counts come from the live sync tables. Successful rows older than 30 days are archived and not
                  included.
                </div>

                {data.stuck && (
                  <div className='mt-1'>
                    <h3 className='h6'>Stuck request</h3>
                    <div>{`First checked ${formatDateTime(data.stuck.since)}, checked ${data.stuck.checks} times with no records sent or data pulls since.`}</div>
                  </div>
                )}

                <div className='mt-1'>
                  <h3 className='h6'>Devices</h3>
                  {data.devices.length ? (
                    <table className='table table-sm'>
                      <thead>
                        <tr>
                          <th>Device</th>
                          <th>App version</th>
                          <th>Last seen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.devices.map((device) => (
                          <tr key={`${device.deviceId}-${device.appVersion}`}>
                            <td>{device.deviceId}</td>
                            <td>{device.appVersion || '-'}</td>
                            <td>{formatDateTime(device.lastSeen)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className='text-muted'>No device seen in this period.</div>
                  )}
                </div>

                {canOpenFailedSync && (
                  <div className='mt-1'>
                    <Link to={failedSyncLink} className='btn secondary-btn px-1dot125'>
                      View failed and recovered uploads
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </DetailCard>
      </div>
    </div>
  );
};

export default SyncHealth;
