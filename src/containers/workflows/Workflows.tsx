import { useCallback, useEffect, useMemo, useState } from 'react';

import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import {
  getWorkflowList,
  getWorkflowPermissions,
  getWorkflowVersions,
  WORKFLOW_KEYS,
  IWorkflowSummary,
  IWorkflowVersion
} from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import HistoryDrawer, { ClockIcon, OpenArrowIcon } from './HistoryDrawer';
import VersionHistory from './VersionHistory';
import { formatEdited, initialsOf } from './workflowRows';

/**
 * The Workflows list (UHIS-3422, UHIS-3828): the PRD's workflows with Version and Last updated; a row opens the workflow
 * on its Questions step. Only while the Workflow Builder is switched on (config.version.enabled) and for whoever holds
 * workflow.view; switched off, the server leaves Workflows out of the menu and this page says it is not available.
 * UHIS-3847/3848: "draft" under the version, "by [name]", a History clock that opens the drawer, an open arrow, an
 * error banner with Retry, and 'No workflows match "[text]".' for a search with no result.
 */
/** One grid for the header and every row, so the columns line up whatever a row holds. */
const GRID: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '48px minmax(160px, 2fr) 90px minmax(180px, 1.5fr) 90px',
  columnGap: 12,
  alignItems: 'center'
};

const Workflows = (): React.ReactElement => {
  const history = useHistory();
  const [search, setSearch] = useState('');
  const [loaded, setLoaded] = useState(false);
  // undefined until the list is read
  const [builderRows, setBuilderRows] = useState<IWorkflowSummary[] | undefined>();
  // the workflow whose history drawer is open, and its versions
  const [historyOf, setHistoryOf] = useState<{ key: string; name: string; versions: IWorkflowVersion[] } | undefined>();
  const [builderOn, setBuilderOn] = useState(false);
  // the list cannot be read: an error banner with Retry
  const [listError, setListError] = useState(false);
  const [canOpen, setCanOpen] = useState(false);

  const loadBuilderList = useCallback(() => {
    setListError(false);
    return getWorkflowList()
      .then(({ data }) => setBuilderRows(data?.entityList || []))
      .catch(() => setListError(true));
  }, []);

  useEffect(() => {
    getWorkflowPermissions()
      .then(({ data }) => ({
        enabled: data?.entity?.enabled === true,
        view: (data?.entityList || []).includes(WORKFLOW_KEYS.VIEW)
      }))
      // a server without the builder
      .catch(() => ({ enabled: false, view: false }))
      .then(({ enabled, view }) => {
        const allowed = enabled && view;
        setBuilderOn(enabled);
        setCanOpen(allowed);
        return allowed ? loadBuilderList() : undefined;
      })
      .finally(() => setLoaded(true));
  }, [loadBuilderList]);

  const shownBuilder = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (builderRows || []).filter((row) => !q || row.name.toLowerCase().includes(q));
  }, [builderRows, search]);

  if (!canOpen) {
    return loaded ? (
      <p className='text-muted' data-testid='no-view-permission'>
        {builderOn
          ? 'You need the permission workflow.view to see the workflows.'
          : 'Workflows are not available right now.'}
      </p>
    ) : (
      <></>
    );
  }

  const open = (key: string) => history.push(PROTECTED_ROUTES.workflowQuestions.replace(':workflow', key));

  const openHistory = (key: string, name: string) => {
    getWorkflowVersions(key)
      .then(({ data }) => setHistoryOf({ key, name, versions: data?.entityList || [] }))
      .catch((e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, 'History not loaded')));
  };

  return (
    <div className='row g-0dot625' data-testid='workflows-page'>
      <div className='col-12'>
        <div className='d-flex align-items-center gap-2 mb-3'>
          <input
            type='search'
            className='form-control'
            style={{ maxWidth: 360 }}
            placeholder='Search workflows'
            aria-label='Search workflows'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {listError && (
          <div
            className='alert alert-danger d-flex align-items-center gap-3'
            role='alert'
            data-testid='workflow-list-error'
          >
            <span>The workflows could not be loaded.</span>
            <button type='button' className='btn btn-sm btn-outline-danger' onClick={() => loadBuilderList()}>
              Retry
            </button>
          </div>
        )}
        {shownBuilder.length > 0 && (
          <div className='fw-bold text-muted border-bottom py-2' style={GRID} data-testid='workflow-header'>
            <span aria-hidden='true' />
            <span>Workflow name</span>
            <span>Version</span>
            <span>Last updated</span>
            <span aria-hidden='true' />
          </div>
        )}
        {shownBuilder.map((row) => (
          <div key={row.key}>
            {/* not a <button>: the row holds the History button, and a button cannot hold another */}
            <div // NOSONAR
              className='border-bottom py-2'
              style={{ ...GRID, cursor: 'pointer' }}
              role='button'
              tabIndex={0}
              aria-label={`Open ${row.name}`}
              data-testid='workflow-row'
              onClick={() => open(row.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  open(row.key);
                }
              }}
            >
              <span className='fw-bold text-center'>{initialsOf(row.name)}</span>
              <span>{row.name}</span>
              <span data-testid='workflow-version'>
                v{row.version}
                {row.hasDraft && (
                  <div className='small text-warning fw-bold' data-testid='workflow-draft'>
                    draft
                  </div>
                )}
              </span>
              <span className='text-muted' data-testid='workflow-updated'>
                {row.updatedAt ? formatEdited(row.updatedAt) : ''}
                {row.updatedByName ? ` by ${row.updatedByName}` : ''}
              </span>
              <span className='d-flex align-items-center gap-2 justify-content-end'>
                <button
                  type='button'
                  className='btn btn-sm btn-link text-secondary p-1'
                  aria-label={`History of ${row.name}`}
                  title='History'
                  data-testid='workflow-history'
                  onClick={(e) => {
                    e.stopPropagation();
                    openHistory(row.key, row.name);
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <ClockIcon />
                </button>
                <span className='text-secondary' data-testid='workflow-open-arrow'>
                  <OpenArrowIcon />
                </span>
              </span>
            </div>
          </div>
        ))}
        {loaded && builderRows && !shownBuilder.length && (
          <p className='text-muted' data-testid='workflow-no-match'>
            {search.trim() ? `No workflows match "${search.trim()}".` : 'No workflows found.'}
          </p>
        )}
        {loaded && builderRows && shownBuilder.length > 0 && (
          <p className='text-muted small mt-2' data-testid='workflow-list-footer'>
            On any row, select the clock to see who changed what, and when.
          </p>
        )}
        {historyOf && (
          <HistoryDrawer subtitle={historyOf.name} onClose={() => setHistoryOf(undefined)}>
            <VersionHistory versions={historyOf.versions} />
          </HistoryDrawer>
        )}
      </div>
    </div>
  );
};

export default Workflows;
