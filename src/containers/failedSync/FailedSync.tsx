import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customTable/CustomTable';
import ModalViewer from '../../components/modal/ModalViewer';
import ModalForm from '../../components/modal/ModalForm';
import Checkbox from '../../components/formFields/Checkbox';
import ResetIconUrl, { ReactComponent as RetryIcon } from '../../assets/images/reset.svg';
import APPCONSTANTS from '../../constants/appConstants';
import { useTablePaginationHook } from '../../hooks/tablePagination';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import {
  clearFailedSyncList,
  fetchFailedSyncListRequest,
  retryFailedSyncRequest
} from '../../store/failedSync/actions';
import {
  failedSyncListSelector,
  failedSyncLoadingSelector,
  failedSyncTotalCountSelector
} from '../../store/failedSync/selectors';
import { IFailedSync, IFailedSyncRetryResult } from '../../store/failedSync/types';
import { useAppDispatch } from '../../store/hooks';
import styles from './FailedSync.module.scss';

const DETERMINISTIC_CATEGORY = 'DETERMINISTIC';
/** Rows rejected for reusing a txnId within their request. Listed, but never retried - the server refuses. */
const DUPLICATE_CATEGORY = 'DUPLICATE';

/**
 * The two listings this screen switches between. `failed` is GET /offline-sync/failed; `recovered` is
 * GET /offline-sync/failed/recovered, the rows that only reached Success because somebody retried them by
 * hand. A recovered row is finished, so nothing on that tab can be retried or selected.
 */
type SyncTab = 'failed' | 'recovered';

const FAILED_TAB: SyncTab = 'failed';
const RECOVERED_TAB: SyncTab = 'recovered';

const TABS: Array<{ id: SyncTab; label: string }> = [
  { id: FAILED_TAB, label: 'Failed Records' },
  { id: RECOVERED_TAB, label: 'Recovered Records' }
];

const SINCE_DAYS_OPTIONS = [
  { id: 15, name: '15 Days' },
  { id: 30, name: '30 Days' },
  { id: 45, name: '45 Days' },
  { id: 90, name: '90 Days' }
];

/**
 * A recovered row is a Success row, and the nightly archival job (UHIS-3441) moves those out of the live
 * table 30 days after the retry that recovered them. A longer window comes back no fuller than 30 days,
 * which reads as missing data rather than as archived data, so the recovered tab stops at 30. Failed rows
 * are archived at 90 days and keep the full list.
 */
const RECOVERED_MAX_SINCE_DAYS = 30;

const RECOVERED_SINCE_DAYS_OPTIONS = SINCE_DAYS_OPTIONS.filter((option) => option.id <= RECOVERED_MAX_SINCE_DAYS);

const TYPE_OPTIONS = [
  { id: 1, name: 'Household' },
  { id: 2, name: 'Assessment' },
  { id: 3, name: 'HouseholdMember' }
];

const CATEGORY_OPTIONS = [
  { id: 1, name: 'TRANSIENT' },
  { id: 2, name: 'BLANK' },
  { id: 3, name: 'DETERMINISTIC' },
  { id: 4, name: 'UNKNOWN' },
  { id: 5, name: 'STUCK' },
  { id: 6, name: 'DUPLICATE' }
];

/**
 * STUCK only ever describes an InProgress row, so it can never match a recovered one - a row that was
 * stuck when it was retried carries no error and reads as BLANK.
 */
const RECOVERED_CATEGORY_OPTIONS = CATEGORY_OPTIONS.filter((option) => option.name !== 'STUCK');

interface IFailedSyncFilters {
  sinceDays: number | null;
  type: string | null;
  category: string | null;
}

/**
 * The two widening flags of a bulk retry, as ticked in the Retry All Retryable modal. They map to the
 * backend's includeBlank/includeStuck: without them only TRANSIENT rows are picked up.
 */
interface IBulkRetryOptions {
  includeBlank: boolean;
  includeStuck: boolean;
}

const EMPTY_BULK_RETRY_OPTIONS: IBulkRetryOptions = { includeBlank: false, includeStuck: false };

/**
 * Formats an ISO timestamp (e.g. "2026-10-12T14:59:00+05:30") as a locale date and time string.
 */
const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

/**
 * Renders the stored error clamped to two lines, so one long stack trace cannot push a row off screen.
 */
const renderErrorCell = ({ errorMessage }: IFailedSync) =>
  errorMessage ? (
    <div
      style={{
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        wordBreak: 'break-word'
      }}
    >
      {errorMessage}
    </div>
  ) : (
    '-'
  );

/**
 * Renders every field of an offline_sync row as a label/value grid, shared by the View and the
 * force-retry confirmation modals so both show the same row details.
 */
const renderFailedSyncDetails = (row: IFailedSync): React.ReactElement => {
  const fields: Array<{ label: string; value: React.ReactNode }> = [
    { label: 'ID', value: row.id },
    { label: 'Type', value: row.type },
    { label: 'Status', value: row.status },
    { label: 'Category', value: row.category },
    { label: 'Retry Attempts', value: row.retryAttempts },
    { label: 'Manual Retry Count', value: row.manualRetryCount ?? '-' },
    { label: 'Retryable', value: row.retryable ? 'Yes' : 'No' },
    { label: 'Synced By', value: row.createdByUsername || '-' },
    { label: 'Synced By Roles', value: row.createdByRoles?.length ? row.createdByRoles.join(', ') : '-' },
    { label: 'Updated By', value: row.updatedByUsername || '-' },
    { label: 'Txn Id', value: row.txnId || '-' },
    { label: 'Request Id', value: row.requestId || '-' },
    { label: 'Parent Id', value: row.parentId ?? '-' },
    { label: 'App Version', value: row.appVersion || '-' },
    { label: 'Device Id', value: row.deviceId || '-' },
    { label: 'Updated At', value: row.updatedAt ? formatDateTime(row.updatedAt) : '-' }
  ];
  return (
    <div className='row g-0dot75'>
      {fields.map((field) => (
        <div className='col-6 mb-0dot75' key={field.label}>
          <div className='text-muted'>{field.label}</div>
          <div>{field.value}</div>
        </div>
      ))}
      <div className='col-12'>
        <div className='text-muted'>Error Message</div>
        <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{row.errorMessage || '-'}</div>
      </div>
    </div>
  );
};

/**
 * FailedSync component for support/admin review and triage of offline_sync rows. Two tabs over the same
 * table: the Failed rows waiting to be recovered, and the rows that only reached Success because somebody
 * retried them by hand, which is where an admin confirms a retry worked.
 * @returns {React.ReactElement}
 */
const FailedSync = (): React.ReactElement => {
  const dispatch = useAppDispatch();
  const history = useHistory();
  const { search, pathname } = useLocation();
  // Set by the Sync health page's "Failed uploads" link: narrows both tabs to one user's uploads.
  const spiceUserId = useMemo(() => {
    const value = Number(new URLSearchParams(search).get('spiceUserId'));
    return Number.isInteger(value) && value > 0 ? value : null;
  }, [search]);
  const { listParams, handlePage } = useTablePaginationHook();
  const failedSyncList = useSelector(failedSyncListSelector);
  const totalCount = useSelector(failedSyncTotalCountSelector);
  const loading = useSelector(failedSyncLoadingSelector);
  const [tab, setTab] = useState<SyncTab>(FAILED_TAB);
  /**
   * Also set by the Sync health page's link, alongside spiceUserId: the window its failedUploads count was
   * taken over. Read only once, for the initial filters state below - the landing tab is always FAILED_TAB,
   * so it is checked against the fuller of the two Since Days option lists. Unlike spiceUserId this is not
   * kept in sync with the URL afterwards: the Since Days filter (Filter/TableFilter) only reads an initial
   * selection on mount, same as every non-facility filter.
   */
  const initialSinceDays = (() => {
    const value = Number(new URLSearchParams(search).get('sinceDays'));
    return SINCE_DAYS_OPTIONS.some((option) => option.id === value) ? value : null;
  })();
  const [filters, setFilters] = useState<IFailedSyncFilters>({
    sinceDays: initialSinceDays,
    type: null,
    category: null
  });
  const [viewRow, setViewRow] = useState<IFailedSync | null>(null);
  const [confirmRow, setConfirmRow] = useState<IFailedSync | null>(null);
  const [retryingId, setRetryingId] = useState<number | null>(null);
  const [showBulkRetry, setShowBulkRetry] = useState(false);
  const [bulkRetrying, setBulkRetrying] = useState(false);
  const [bulkRetryOptions, setBulkRetryOptions] = useState<IBulkRetryOptions>(EMPTY_BULK_RETRY_OPTIONS);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showSelectedRetry, setShowSelectedRetry] = useState(false);
  const [selectedRetrying, setSelectedRetrying] = useState(false);

  const isRecovered = tab === RECOVERED_TAB;

  /**
   * Fetches the current tab's list based on the filters and page. Both tabs take the same filters and fill
   * the same slice, so only the endpoint the saga calls differs.
   */
  const fetchDetails = useCallback(() => {
    dispatch(
      fetchFailedSyncListRequest({
        payload: {
          sinceDays: filters.sinceDays,
          type: filters.type,
          category: filters.category,
          spiceUserId,
          skip: (listParams.page - APPCONSTANTS.INITIAL_PAGE) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          recovered: isRecovered
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(
              e,
              APPCONSTANTS.OOPS,
              isRecovered ? APPCONSTANTS.RECOVERED_SYNC_FETCH_ERROR : APPCONSTANTS.FAILED_SYNC_FETCH_ERROR
            )
          );
        }
      })
    );
  }, [dispatch, filters, isRecovered, listParams.page, listParams.rowsPerPage, spiceUserId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  /**
   * Drops the selection whenever the rows behind it change. Retrying an id the user can no longer see -
   * because the page or a filter moved on - would be a retry they never asked for.
   */
  useEffect(() => {
    setSelectedIds([]);
  }, [filters, listParams.page, tab, spiceUserId]);

  /**
   * Clear the failed sync list on unmount.
   */
  useEffect(() => {
    return () => {
      dispatch(clearFailedSyncList());
    };
  }, [dispatch]);

  /**
   * Handles the Since Days/Type/Category dropdown filter changes. Since Days stores the selected option's
   * id directly (the day count itself); Type/Category map the id back to its option name.
   */
  const handleFilterChange = (optionIds: number[], key: string) => {
    handlePage(1);
    if (key === 'sinceDays') {
      setFilters((prev) => ({ ...prev, sinceDays: optionIds.length ? optionIds[0] : null }));
      return;
    }
    const options = key === 'type' ? TYPE_OPTIONS : CATEGORY_OPTIONS;
    const selectedName = optionIds.length ? (options.find((option) => option.id === optionIds[0])?.name ?? null) : null;
    setFilters((prev) => ({ ...prev, [key]: selectedName }));
  };

  /**
   * Switches between the failed and recovered listings. The two carry different rows and, for Category,
   * different options, so the filters, the page and any selection are cleared rather than carried across -
   * a filter left over from the other tab would silently narrow this one.
   */
  const handleTabChange = useCallback(
    (nextTab: SyncTab) => {
      if (nextTab === tab) {
        return;
      }
      setTab(nextTab);
      setFilters({ sinceDays: null, type: null, category: null });
      handlePage(APPCONSTANTS.INITIAL_PAGE);
    },
    [tab, handlePage]
  );

  /**
   * Shows the toast for a retry result and refreshes the list so the row's updated status/attempts show up.
   */
  const handleRetryResult = useCallback(
    (results: IFailedSyncRetryResult[]) => {
      const result = results?.[0];
      if (result?.outcome === 'QUEUED') {
        toastCenter.success(APPCONSTANTS.SUCCESS, result.detail || 'Row queued for retry.');
      } else {
        toastCenter.error(APPCONSTANTS.OOPS, result?.detail || APPCONSTANTS.FAILED_SYNC_RETRY_ERROR);
      }
      fetchDetails();
    },
    [fetchDetails]
  );

  /**
   * Dispatches the retry request for one row. `force` is only ever true for a DETERMINISTIC row, sent after
   * the user confirms the force-retry modal.
   */
  const triggerRetry = useCallback(
    (row: IFailedSync, force: boolean) => {
      setRetryingId(row.id);
      dispatch(
        retryFailedSyncRequest({
          payload: { ids: [row.id], force },
          successCb: (results) => {
            setRetryingId(null);
            handleRetryResult(results);
          },
          failureCb: (e) => {
            setRetryingId(null);
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.FAILED_SYNC_RETRY_ERROR));
          }
        })
      );
    },
    [dispatch, handleRetryResult]
  );

  /**
   * Handles the Retry button click. A DETERMINISTIC row always goes through the force-retry confirmation
   * modal first; every other category is retried immediately.
   */
  const handleRetryClick = useCallback(
    (row: IFailedSync) => {
      if (row.category === DETERMINISTIC_CATEGORY) {
        setConfirmRow(row);
      } else {
        triggerRetry(row, false);
      }
    },
    [triggerRetry]
  );

  /**
   * Confirms the force retry of the row shown in the confirmation modal.
   */
  const handleConfirmForceRetry = useCallback(() => {
    if (confirmRow) {
      triggerRetry(confirmRow, true);
    }
    setConfirmRow(null);
  }, [confirmRow, triggerRetry]);

  /**
   * Opens the bulk retry modal with both options cleared, so a previous run's ticks are never resent.
   */
  const handleBulkRetryClick = useCallback(() => {
    setBulkRetryOptions(EMPTY_BULK_RETRY_OPTIONS);
    setShowBulkRetry(true);
  }, []);

  /**
   * Toggles one of the bulk retry options.
   */
  const handleBulkRetryOptionChange = useCallback((key: keyof IBulkRetryOptions, checked: boolean) => {
    setBulkRetryOptions((prev) => ({ ...prev, [key]: checked }));
  }, []);

  /**
   * Reports a bulk retry. The server picks the rows, then skips any it cannot replay (a stuck row with no
   * txnId, for one), so the queued count is reported against how many it picked rather than assumed.
   */
  const handleBulkRetryResult = useCallback(
    (results: IFailedSyncRetryResult[]) => {
      const picked = results?.length ?? 0;
      const queued = results?.filter((result) => result.outcome === 'QUEUED').length ?? 0;
      if (!picked) {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.FAILED_SYNC_BULK_RETRY_NONE);
      } else if (queued) {
        toastCenter.success(APPCONSTANTS.SUCCESS, `${queued} of ${picked} row(s) queued for retry.`);
      } else {
        toastCenter.error(APPCONSTANTS.OOPS, `None of the ${picked} row(s) picked up could be queued.`);
      }
      fetchDetails();
    },
    [fetchDetails]
  );

  /**
   * Dispatches the bulk retry. No ids are sent, so the server selects the retryable rows itself; the
   * Since Days filter is passed on when set so the retry covers the same window as the listing on screen.
   * spiceUserId is passed on too, so a bulk retry run while the page is filtered to one user only ever
   * re-queues that user's rows, never anyone else's.
   */
  const handleBulkRetrySubmit = useCallback(() => {
    setBulkRetrying(true);
    dispatch(
      retryFailedSyncRequest({
        payload: {
          includeBlank: bulkRetryOptions.includeBlank,
          includeStuck: bulkRetryOptions.includeStuck,
          ...(filters.sinceDays ? { sinceDays: filters.sinceDays } : {}),
          ...(spiceUserId ? { spiceUserId } : {})
        },
        successCb: (results) => {
          setBulkRetrying(false);
          setShowBulkRetry(false);
          handleBulkRetryResult(results);
        },
        failureCb: (e) => {
          setBulkRetrying(false);
          setShowBulkRetry(false);
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.FAILED_SYNC_BULK_RETRY_ERROR));
        }
      })
    );
  }, [dispatch, bulkRetryOptions, filters.sinceDays, spiceUserId, handleBulkRetryResult]);

  /**
   * Keeps the selection to ids that are still on the page, and narrows the table's generic id type back to
   * the numbers the retry API takes.
   */
  const handleSelectionChange = useCallback((rowIds: Array<string | number>) => {
    setSelectedIds(rowIds.map(Number).filter((id) => !Number.isNaN(id)));
  }, []);

  /**
   * A DETERMINISTIC row would only be skipped by an unforced retry, and forcing a whole selection is not
   * something to decide for the user, so those rows cannot be selected. They are still retryable one at a
   * time from the list, where the force confirmation names the single row being forced. A DUPLICATE row is
   * never retryable, so it cannot be selected either.
   */
  const isRowSelectable = useCallback(
    (row: IFailedSync) => row.category !== DETERMINISTIC_CATEGORY && row.category !== DUPLICATE_CATEGORY,
    []
  );

  /**
   * Reports a retry of the selected rows, naming the rows that were not queued so a partial run is not
   * read as a complete one.
   */
  const handleSelectedRetryResult = useCallback(
    (results: IFailedSyncRetryResult[]) => {
      const sent = results?.length ?? 0;
      const queued = results?.filter((result) => result.outcome === 'QUEUED').length ?? 0;
      if (queued === sent && sent) {
        toastCenter.success(APPCONSTANTS.SUCCESS, `${queued} row(s) queued for retry.`);
      } else if (queued) {
        toastCenter.success(APPCONSTANTS.SUCCESS, `${queued} of ${sent} row(s) queued for retry.`);
      } else {
        toastCenter.error(APPCONSTANTS.OOPS, results?.[0]?.detail || APPCONSTANTS.FAILED_SYNC_BULK_RETRY_ERROR);
      }
      setSelectedIds([]);
      fetchDetails();
    },
    [fetchDetails]
  );

  /**
   * Retries the selected rows by id. max is sent as the number selected because the server otherwise caps
   * an id list at its own default and would silently drop the rest. No force is sent: a DETERMINISTIC row,
   * the only kind force applies to, cannot be part of a selection.
   */
  const handleSelectedRetrySubmit = useCallback(() => {
    setSelectedRetrying(true);
    dispatch(
      retryFailedSyncRequest({
        payload: {
          ids: selectedIds,
          max: selectedIds.length
        },
        successCb: (results) => {
          setSelectedRetrying(false);
          setShowSelectedRetry(false);
          handleSelectedRetryResult(results);
        },
        failureCb: (e) => {
          setSelectedRetrying(false);
          setShowSelectedRetry(false);
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.FAILED_SYNC_BULK_RETRY_ERROR));
        }
      })
    );
  }, [dispatch, selectedIds, handleSelectedRetryResult]);

  /**
   * The recovered tab drops the Retryable/Error ordering of the failed one and leads with what an admin
   * came to check: how many hand retries the record took, the error that was last recorded before it went
   * through, who triggered the retry, and when it finally succeeded.
   */
  const columnDefs = useMemo(
    () =>
      isRecovered
        ? [
            { id: 1, name: 'id', label: 'ID', width: '10%' },
            { id: 2, name: 'type', label: 'Type' },
            { id: 3, name: 'category', label: 'Category' },
            { id: 4, name: 'manualRetryCount', label: 'Manual Retry Count', width: '8%' },
            { id: 5, name: 'errorMessage', label: 'Last Error', width: '20%', cellFormatter: renderErrorCell },
            {
              id: 6,
              name: 'createdByUsername',
              label: 'Synced By',
              cellFormatter: ({ createdByUsername }: IFailedSync) => createdByUsername || '-'
            },
            {
              id: 7,
              name: 'updatedByUsername',
              label: 'Updated By',
              cellFormatter: ({ updatedByUsername }: IFailedSync) => updatedByUsername || '-'
            },
            {
              id: 8,
              name: 'updatedAt',
              label: 'Succeeded At',
              cellFormatter: ({ updatedAt }: IFailedSync) => (updatedAt ? formatDateTime(updatedAt) : '-')
            }
          ]
        : [
            { id: 1, name: 'id', label: 'ID', width: '10%' },
            { id: 2, name: 'type', label: 'Type' },
            { id: 3, name: 'category', label: 'Category' },
            { id: 4, name: 'errorMessage', label: 'Error Message', width: '20%', cellFormatter: renderErrorCell },
            { id: 5, name: 'manualRetryCount', label: 'Manual Retry Count', width: '8%' },
            {
              id: 6,
              name: 'createdByUsername',
              label: 'Synced By',
              cellFormatter: ({ createdByUsername }: IFailedSync) => createdByUsername || '-'
            },
            {
              id: 7,
              name: 'updatedAt',
              label: 'Updated At',
              cellFormatter: ({ updatedAt }: IFailedSync) => (updatedAt ? formatDateTime(updatedAt) : '-')
            }
          ],
    [isRecovered]
  );

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        <DetailCard
          header='Failed Sync'
          isFilter={true}
          {...(isRecovered
            ? {}
            : {
                buttonLabel: 'Retry All Retryable',
                buttonIcon: ResetIconUrl,
                onButtonClick: handleBulkRetryClick,
                customLabel: `Retry Selected${selectedIds.length ? ` (${selectedIds.length})` : ''}`,
                customButtonIcon: ResetIconUrl,
                customButtonDisabled: !selectedIds.length,
                onCustomClick: () => setShowSelectedRetry(true)
              })}
          onChange={handleFilterChange}
          onFilterData={[
            {
              id: 1,
              name: 'Since Days',
              key: 'sinceDays',
              isFacility: false,
              isSearchable: false,
              isSingleSelect: true,
              data: isRecovered ? RECOVERED_SINCE_DAYS_OPTIONS : SINCE_DAYS_OPTIONS,
              isShow: true,
              resetKey: tab,
              initialSelectedIds: filters.sinceDays ? [filters.sinceDays] : []
            },
            {
              id: 2,
              name: 'Type',
              key: 'type',
              isFacility: false,
              isSearchable: false,
              isSingleSelect: true,
              data: TYPE_OPTIONS,
              isShow: true,
              resetKey: tab
            },
            {
              id: 3,
              name: 'Category',
              key: 'category',
              isFacility: false,
              isSearchable: false,
              isSingleSelect: true,
              data: isRecovered ? RECOVERED_CATEGORY_OPTIONS : CATEGORY_OPTIONS,
              isShow: true,
              resetKey: tab
            }
          ]}
        >
          <>
            <ul className={`nav ${styles.tabs}`} role='tablist'>
              {TABS.map(({ id, label }) => (
                <li className='nav-item' key={id} role='presentation'>
                  <button
                    type='button'
                    role='tab'
                    aria-selected={tab === id}
                    className={`${styles.tab} ${tab === id ? styles.active : ''}`}
                    onClick={() => handleTabChange(id)}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
            {spiceUserId && (
              <div className={styles.tabHint}>
                {`Showing uploads of user ${spiceUserId} only. `}
                <button
                  type='button'
                  className='btn btn-link p-0 align-baseline'
                  onClick={() => history.push(pathname)}
                >
                  Show all users
                </button>
              </div>
            )}
            {isRecovered && <div className={styles.tabHint}>{APPCONSTANTS.RECOVERED_SYNC_INFO}</div>}
            <CustomTable
              loading={loading}
              rowData={failedSyncList}
              columnsDef={columnDefs}
              isEdit={false}
              isDelete={false}
              isView={true}
              onRowView={setViewRow}
              isSelectable={!isRecovered}
              selectedRowIds={selectedIds}
              isRowSelectable={isRowSelectable}
              onSelectionChange={handleSelectionChange}
              isCustom={!isRecovered}
              CustomIcon={RetryIcon}
              customTitle='Retry'
              customIconStyle={{ width: 16 }}
              onCustomConfirmed={handleRetryClick}
              actionFormatter={{
                hideCustomIcon: (rowData: IFailedSync) =>
                  rowData.id === retryingId || rowData.category === DUPLICATE_CATEGORY
              }}
              page={listParams.page}
              rowsPerPage={listParams.rowsPerPage}
              count={totalCount}
              handlePageChange={handlePage}
            />
          </>
        </DetailCard>
      </div>
      <ModalViewer
        show={Boolean(viewRow)}
        title={`${isRecovered ? 'Recovered' : 'Failed'} Sync Details - ID ${viewRow?.id ?? ''}`}
        handleCancel={() => setViewRow(null)}
        size='modal-lg'
      >
        {viewRow ? <div className='p-1dot25'>{renderFailedSyncDetails(viewRow)}</div> : <></>}
      </ModalViewer>
      <ModalForm
        show={Boolean(confirmRow)}
        title='Confirm Force Retry'
        cancelText='Cancel'
        submitText='Confirm'
        handleCancel={() => setConfirmRow(null)}
        handleFormSubmit={handleConfirmForceRetry}
        size='modal-lg'
      >
        {confirmRow ? (
          <div>
            <p>{APPCONSTANTS.FAILED_SYNC_RETRY_FORCE_WARNING}</p>
            {renderFailedSyncDetails(confirmRow)}
          </div>
        ) : (
          <></>
        )}
      </ModalForm>
      <ModalForm
        show={showSelectedRetry}
        title='Retry Selected Rows'
        cancelText='Cancel'
        submitText={selectedRetrying ? 'Retrying...' : 'Retry'}
        submitDisabled={selectedRetrying}
        handleCancel={() => setShowSelectedRetry(false)}
        handleFormSubmit={handleSelectedRetrySubmit}
      >
        <div>
          <p>{`Retry ${selectedIds.length} selected row(s)?`}</p>
        </div>
      </ModalForm>
      <ModalForm
        show={showBulkRetry}
        title='Retry All Retryable'
        cancelText='Cancel'
        submitText={bulkRetrying ? 'Retrying...' : 'Retry'}
        submitDisabled={bulkRetrying}
        handleCancel={() => setShowBulkRetry(false)}
        handleFormSubmit={handleBulkRetrySubmit}
      >
        <div>
          <p>{APPCONSTANTS.FAILED_SYNC_BULK_RETRY_INFO}</p>
          <div className='mb-0dot5'>
            <Checkbox
              label='Include BLANK rows'
              name='includeBlank'
              checked={bulkRetryOptions.includeBlank}
              onChange={(e) => handleBulkRetryOptionChange('includeBlank', e.target.checked)}
            />
          </div>
          <div className='mb-0dot75'>
            <Checkbox
              label='Include STUCK rows'
              name='includeStuck'
              checked={bulkRetryOptions.includeStuck}
              onChange={(e) => handleBulkRetryOptionChange('includeStuck', e.target.checked)}
            />
          </div>
          <div className='text-muted'>
            {filters.sinceDays
              ? `Covers failures from the last ${filters.sinceDays} days, matching the Since Days filter.`
              : 'Covers the default look-back window. Set the Since Days filter to widen it.'}
          </div>
          {spiceUserId && (
            <div className='text-muted'>{`Scoped to user ${spiceUserId} only, matching the page's user filter.`}</div>
          )}
        </div>
      </ModalForm>
    </div>
  );
};

export default FailedSync;
