import { useCallback, useEffect, useMemo, useState } from 'react';

import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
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
import HistoryDrawer, { ClockIcon } from './HistoryDrawer';
import VersionHistory from './VersionHistory';
import { formatEdited } from './workflowRows';

/** Cell renderers for the list. They need nothing from the page's state, so they live at module scope rather than
 * being rebuilt on every render (SonarQube S6478). CustomTable calls a cellFormatter, so these are plain functions
 * returning JSX, not components. */
const workflowNameCell = (row: IWorkflowSummary) => <span data-testid='workflow-name'>{row.name}</span>;

const workflowVersionCell = (row: IWorkflowSummary) => (
  <span data-testid='workflow-version'>
    v{row.version}
    {row.hasDraft && (
      <div className='small text-warning fw-bold' data-testid='workflow-draft'>
        draft
      </div>
    )}
  </span>
);

const workflowUpdatedCell = (row: IWorkflowSummary) => (
  <span className='charcoal-grey-text' data-testid='workflow-updated'>
    {row.updatedAt ? formatEdited(row.updatedAt) : ''}
    {row.updatedByName ? ` by ${row.updatedByName}` : ''}
  </span>
);

/**
 * The Workflows list (UHIS-3422, UHIS-3828): the PRD's workflows with Version and Last updated; a row opens the workflow
 * on its Questions step. Only while the Workflow Builder is switched on (config.version.enabled) and for whoever holds
 * workflow.view; switched off, the server leaves Workflows out of the menu and this page says it is not available.
 * UHIS-3847/3848: "draft" under the version, "by [name]", a History clock that opens the drawer, an error banner
 * with Retry, and 'No workflows match "[text]".' for a search with no result.
 * The rows are shown in the shared CustomTable inside a DetailCard, like the other list pages; the server returns the
 * whole list, so search and pagination are done here. A row is opened with a click or, per UHIS-3849, with Enter on
 * the focused row.
 */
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
  const [page, setPage] = useState<number>(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState<number>(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);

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

  const pageRows = useMemo(
    () => shownBuilder.slice((page - APPCONSTANTS.INITIAL_PAGE) * rowsPerPage, page * rowsPerPage),
    [shownBuilder, page, rowsPerPage]
  );

  const handleSearch = useCallback((text: string) => {
    setSearch(text);
    setPage(APPCONSTANTS.INITIAL_PAGE);
  }, []);

  if (!canOpen) {
    return loaded ? (
      <p className='fs-0dot875 charcoal-grey-text' data-testid='no-view-permission'>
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

  const trimmedSearch = search.trim();

  return (
    <div className='row g-0dot625' data-testid='workflows-page'>
      <div className='col-12'>
        {listError && (
          <div
            className='alert alert-danger d-flex align-items-center gap-1'
            role='alert'
            data-testid='workflow-list-error'
          >
            <span>The workflows could not be loaded.</span>
            <button type='button' className='btn danger-btn' onClick={() => loadBuilderList()}>
              Retry
            </button>
          </div>
        )}
        <DetailCard header='Workflows' isSearch={true} searchPlaceholder='Search workflows' onSearch={handleSearch}>
          <CustomTable
            rowData={pageRows}
            rowIdKey='key'
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Workflow name',
                width: '40%',
                cellFormatter: workflowNameCell
              },
              {
                id: 2,
                name: 'version',
                label: 'Version',
                width: '15%',
                cellFormatter: workflowVersionCell
              },
              {
                id: 3,
                name: 'updatedAt',
                label: 'Last updated',
                width: '35%',
                cellFormatter: workflowUpdatedCell
              }
            ]}
            isEdit={false}
            isDelete={false}
            extraActionIcons={[
              {
                key: 'workflow-history',
                title: 'History',
                Icon: ClockIcon,
                getAriaLabel: (row: IWorkflowSummary) => `History of ${row.name}`,
                onClick: (row: IWorkflowSummary) => openHistory(row.key, row.name)
              }
            ]}
            loading={!builderRows && !listError}
            page={page}
            rowsPerPage={rowsPerPage}
            count={shownBuilder.length}
            handlePageChange={(pageNo: number, perPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
              setPage(pageNo);
              setRowsPerPage(perPage);
            }}
            handleRowClick={(row: IWorkflowSummary) => open(row.key)}
            rowAriaLabel={(row: IWorkflowSummary) => `Open ${row.name}`}
            noDataText={trimmedSearch ? `No workflows match "${trimmedSearch}".` : 'No workflows found.'}
          />
        </DetailCard>
        {loaded && builderRows && shownBuilder.length > 0 && (
          <p className='fs-0dot75 charcoal-grey-text mt-0dot5' data-testid='workflow-list-footer'>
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
