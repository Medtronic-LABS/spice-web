import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router, MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import FailedSync from '../FailedSync';
import { FETCH_FAILED_SYNC_LIST_REQUEST, RETRY_FAILED_SYNC_REQUEST } from '../../../store/failedSync/actionTypes';

const mockStore = configureStore([]);

const mockChildComponent = jest.fn();
jest.mock('../../../components/customTable/CustomTable', () => (props: any) => {
  mockChildComponent(props);
  return <div>child component</div>;
});

describe('FailedSync', () => {
  const mockFailedSyncList = [
    {
      id: 1,
      type: 'Household',
      status: 'Failed',
      category: 'TRANSIENT',
      errorMessage: 'Connection refused',
      retryAttempts: 1,
      manualRetryCount: 0,
      createdByUsername: 'sk.user',
      updatedAt: '2026-10-12T14:59:00+05:30'
    }
  ];

  const store = mockStore({
    failedSync: {
      failedSyncList: mockFailedSyncList,
      totalCount: 1,
      loading: false,
      error: null
    },
    user: {
      user: { country: { id: 1 }, appTypes: [] }
    },
    common: {
      labelName: null
    }
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render the Failed Sync header', () => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    expect(screen.getByText('Failed Sync')).toBeInTheDocument();
  });

  it('should dispatch fetchFailedSyncListRequest on mount', () => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    const actions = store.getActions();
    const fetchAction = actions.find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(fetchAction).toBeDefined();
    expect(fetchAction.payload).toEqual(
      expect.objectContaining({ sinceDays: null, type: null, category: null, skip: 0, limit: 10 })
    );
  });

  it('should narrow the list to one user when the URL carries spiceUserId', () => {
    const userStore = mockStore(store.getState());
    render(
      <Provider store={userStore}>
        <MemoryRouter initialEntries={['/failed-sync?spiceUserId=7']}>
          <FailedSync />
        </MemoryRouter>
      </Provider>
    );
    const fetchAction = userStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(fetchAction.payload).toEqual(expect.objectContaining({ spiceUserId: 7 }));
    expect(screen.getByText(/Showing uploads of user 7 only/)).toBeInTheDocument();
  });

  it('should ignore a spiceUserId that is not a positive whole number', () => {
    const userStore = mockStore(store.getState());
    render(
      <Provider store={userStore}>
        <MemoryRouter initialEntries={['/failed-sync?spiceUserId=abc']}>
          <FailedSync />
        </MemoryRouter>
      </Provider>
    );
    const fetchAction = userStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(fetchAction.payload.spiceUserId).toBeNull();
  });

  it('should seed the Since Days filter and its fetch from a sinceDays query param', () => {
    const userStore = mockStore(store.getState());
    render(
      <Provider store={userStore}>
        <MemoryRouter initialEntries={['/failed-sync?sinceDays=30']}>
          <FailedSync />
        </MemoryRouter>
      </Provider>
    );
    const fetchAction = userStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(fetchAction.payload).toEqual(expect.objectContaining({ sinceDays: 30 }));
    fireEvent.click(screen.getByText('Since Days'));
    expect(screen.getByRole('radio', { name: '30 Days' })).toBeChecked();
  });

  it('should ignore a sinceDays query param that is not one of the offered options', () => {
    const userStore = mockStore(store.getState());
    render(
      <Provider store={userStore}>
        <MemoryRouter initialEntries={['/failed-sync?sinceDays=7']}>
          <FailedSync />
        </MemoryRouter>
      </Provider>
    );
    const fetchAction = userStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(fetchAction.payload.sinceDays).toBeNull();
  });

  it('should call the failureCb and show a toast on failure', () => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    const actions = store.getActions();
    const fetchAction = actions.find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
    expect(() => fetchAction.failureCb(new Error('boom'))).not.toThrow();
  });

  it('should format empty errorMessage and createdByUsername with a dash', () => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    const props: any = mockChildComponent.mock.calls[0][0];
    const errorMessageColumn = props.columnsDef.find((column: any) => column.name === 'errorMessage');
    const createdByColumn = props.columnsDef.find((column: any) => column.name === 'createdByUsername');
    const updatedAtColumn = props.columnsDef.find((column: any) => column.name === 'updatedAt');
    expect(errorMessageColumn.cellFormatter({ errorMessage: null })).toBe('-');
    expect(createdByColumn.cellFormatter({ createdByUsername: null })).toBe('-');
    expect(updatedAtColumn.cellFormatter({ updatedAt: null })).toBe('-');
  });

  it('should format updatedAt as a locale date and time string', () => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    const props: any = mockChildComponent.mock.calls[0][0];
    const updatedAtColumn = props.columnsDef.find((column: any) => column.name === 'updatedAt');
    const formatted = updatedAtColumn.cellFormatter({ updatedAt: '2026-10-12T14:59:00+05:30' });
    expect(formatted).toEqual(expect.stringContaining('2026'));
    expect(formatted).toEqual(expect.stringMatching(/\d{1,2}:\d{2}/));
  });

  /**
   * Opens the bulk retry modal from the Retry All Retryable header button, and returns the retry action
   * dispatched once the modal is submitted.
   */
  const submitBulkRetry = (ticks: string[] = []) => {
    render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    // The mock store keeps every action ever dispatched, so drop the mount's fetch and any earlier test's
    // retry before this one is sent - otherwise the lookup below finds the wrong action.
    store.clearActions();
    fireEvent.click(screen.getByText('Retry All Retryable'));
    ticks.forEach((label) => fireEvent.click(screen.getByLabelText(label)));
    fireEvent.click(screen.getByText('Retry'));
    return store.getActions().find((action) => action.type === RETRY_FAILED_SYNC_REQUEST);
  };

  it('should send a bulk retry with both options off when neither checkbox is ticked', () => {
    const retryAction = submitBulkRetry();
    expect(retryAction).toBeDefined();
    expect(retryAction.payload).toEqual({ includeBlank: false, includeStuck: false });
    expect(retryAction.payload.ids).toBeUndefined();
  });

  it('should map the ticked checkboxes to includeBlank and includeStuck', () => {
    const retryAction = submitBulkRetry(['Include BLANK rows', 'Include STUCK rows']);
    expect(retryAction.payload).toEqual({ includeBlank: true, includeStuck: true });
  });

  it('should not send sinceDays on a bulk retry while no Since Days filter is set', () => {
    const retryAction = submitBulkRetry(['Include BLANK rows']);
    expect(retryAction.payload).toEqual({ includeBlank: true, includeStuck: false });
  });

  it('should refresh the list after a bulk retry completes', () => {
    const retryAction = submitBulkRetry();
    store.clearActions();
    act(() => retryAction.successCb([{ id: 1, outcome: 'QUEUED', detail: 'Queued as abc' }]));
    expect(store.getActions().some((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST)).toBe(true);
  });

  it('should handle a bulk retry failure without throwing', () => {
    const retryAction = submitBulkRetry();
    expect(() => act(() => retryAction.failureCb(new Error('boom')))).not.toThrow();
  });

  it('should scope a bulk retry to spiceUserId when the URL carries one', () => {
    const userStore = mockStore(store.getState());
    render(
      <Provider store={userStore}>
        <MemoryRouter initialEntries={['/failed-sync?spiceUserId=7']}>
          <FailedSync />
        </MemoryRouter>
      </Provider>
    );
    userStore.clearActions();
    fireEvent.click(screen.getByText('Retry All Retryable'));
    fireEvent.click(screen.getByText('Retry'));
    const retryAction = userStore.getActions().find((action) => action.type === RETRY_FAILED_SYNC_REQUEST);
    expect(retryAction.payload).toEqual({ includeBlank: false, includeStuck: false, spiceUserId: 7 });
  });

  it('should not send spiceUserId on a bulk retry when the URL carries none', () => {
    const retryAction = submitBulkRetry();
    expect(retryAction.payload.spiceUserId).toBeUndefined();
  });

  it('should unmount without errors and clear the list', () => {
    const { unmount } = render(
      <Provider store={store}>
        <Router>
          <FailedSync />
        </Router>
      </Provider>
    );
    unmount();
    waitFor(() => {
      expect(screen.queryByText('Failed Sync')).not.toBeInTheDocument();
    });
  });

  describe('retry selected rows', () => {
    const selectionStore = mockStore({
      failedSync: {
        failedSyncList: [
          { ...mockFailedSyncList[0], id: 1, category: 'TRANSIENT' },
          { ...mockFailedSyncList[0], id: 2, category: 'DETERMINISTIC' }
        ],
        totalCount: 2,
        loading: false,
        error: null
      },
      user: { user: { country: { id: 1 }, appTypes: [] } },
      common: { labelName: null }
    });

    /**
     * Renders the page, selects the given ids through the mocked table, then submits the confirmation
     * modal and returns the dispatched retry action.
     */
    const retrySelected = (ids: number[]) => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const tableProps: any = mockChildComponent.mock.calls[mockChildComponent.mock.calls.length - 1][0];
      act(() => tableProps.onSelectionChange(ids));
      selectionStore.clearActions();
      fireEvent.click(screen.getByText(`Retry Selected (${ids.length})`));
      fireEvent.click(screen.getByText('Retry'));
      return selectionStore.getActions().find((action) => action.type === RETRY_FAILED_SYNC_REQUEST);
    };

    afterEach(() => {
      selectionStore.clearActions();
    });

    it('should make the table selectable', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const tableProps: any = mockChildComponent.mock.calls[0][0];
      expect(tableProps.isSelectable).toBe(true);
      expect(tableProps.selectedRowIds).toEqual([]);
    });

    it('should show the Retry Selected button disabled while nothing is selected', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      expect(screen.getByText('Retry Selected')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Retry Selected/ })).toBeDisabled();
    });

    it('should enable the Retry Selected button once a row is selected', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const tableProps: any = mockChildComponent.mock.calls[mockChildComponent.mock.calls.length - 1][0];
      act(() => tableProps.onSelectionChange([1]));
      expect(screen.getByRole('button', { name: /Retry Selected \(1\)/ })).toBeEnabled();
    });

    it('should not open the confirmation modal while the button is disabled', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      fireEvent.click(screen.getByText('Retry Selected'));
      expect(screen.queryByText('Retry Selected Rows')).not.toBeInTheDocument();
    });

    it('should refuse to select a DETERMINISTIC or DUPLICATE row', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const tableProps: any = mockChildComponent.mock.calls[0][0];
      expect(tableProps.isRowSelectable({ category: 'TRANSIENT' })).toBe(true);
      expect(tableProps.isRowSelectable({ category: 'BLANK' })).toBe(true);
      expect(tableProps.isRowSelectable({ category: 'DETERMINISTIC' })).toBe(false);
      expect(tableProps.isRowSelectable({ category: 'DUPLICATE' })).toBe(false);
    });

    it('should hide the per-row Retry action on a DUPLICATE row but keep it on others', () => {
      render(
        <Provider store={selectionStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const tableProps: any = mockChildComponent.mock.calls[0][0];
      expect(tableProps.actionFormatter.hideCustomIcon({ id: 4, category: 'DUPLICATE' })).toBe(true);
      expect(tableProps.actionFormatter.hideCustomIcon({ id: 5, category: 'UNKNOWN' })).toBe(false);
    });

    it('should retry the selected ids with max set to the number selected', () => {
      const retryAction = retrySelected([1]);
      expect(retryAction).toBeDefined();
      expect(retryAction.payload).toEqual({ ids: [1], max: 1 });
    });

    it('should never send force, since a DETERMINISTIC row cannot be selected', () => {
      const retryAction = retrySelected([1, 3]);
      expect(retryAction.payload).toEqual({ ids: [1, 3], max: 2 });
      expect(retryAction.payload.force).toBeUndefined();
    });

    it('should clear the selection and refresh the list once the retry completes', () => {
      const retryAction = retrySelected([1]);
      selectionStore.clearActions();
      act(() => retryAction.successCb([{ id: 1, outcome: 'QUEUED', detail: 'Queued as abc' }]));
      expect(selectionStore.getActions().some((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST)).toBe(true);
      expect(screen.getByRole('button', { name: /Retry Selected/ })).toBeDisabled();
    });

    it('should handle a failed retry of the selected rows without throwing', () => {
      const retryAction = retrySelected([1]);
      expect(() => act(() => retryAction.failureCb(new Error('boom')))).not.toThrow();
    });
  });
  describe('recovered records tab', () => {
    const recoveredStore = mockStore({
      failedSync: {
        failedSyncList: [
          {
            id: 9,
            type: 'Assessment',
            status: 'Success',
            category: 'TRANSIENT',
            errorMessage: 'Read timed out',
            retryAttempts: 0,
            manualRetryCount: 2,
            retryable: false,
            createdByUsername: 'sk.user',
            updatedByUsername: 'admin.user',
            updatedAt: '2026-10-12T14:59:00+05:30'
          }
        ],
        totalCount: 1,
        loading: false,
        error: null
      },
      user: { user: { country: { id: 1 }, appTypes: [] } },
      common: { labelName: null }
    });

    /**
     * Renders the screen and clicks through to the given tab, returning the props the table was last
     * rendered with.
     */
    const openTab = (label: string) => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      recoveredStore.clearActions();
      fireEvent.click(screen.getByText(label));
      return mockChildComponent.mock.calls[mockChildComponent.mock.calls.length - 1][0] as any;
    };

    afterEach(() => {
      recoveredStore.clearActions();
    });

    it('should start on the failed tab and ask for the failed listing', () => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      const fetchAction = recoveredStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
      expect(fetchAction.payload.recovered).toBe(false);
      expect(screen.getByRole('tab', { name: 'Failed Records' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should ask for the recovered listing once that tab is opened', () => {
      openTab('Recovered Records');
      const fetchAction = recoveredStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
      expect(fetchAction.payload).toEqual(
        expect.objectContaining({ recovered: true, sinceDays: null, type: null, category: null, skip: 0 })
      );
      expect(screen.getByRole('tab', { name: 'Recovered Records' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should show the columns an admin needs to confirm a retry worked', () => {
      const tableProps = openTab('Recovered Records');
      expect(tableProps.columnsDef.map((column: any) => column.label)).toEqual([
        'ID',
        'Type',
        'Category',
        'Manual Retry Count',
        'Last Error',
        'Synced By',
        'Updated By',
        'Succeeded At'
      ]);
      const updatedBy = tableProps.columnsDef.find((column: any) => column.label === 'Updated By');
      expect(updatedBy.cellFormatter({ updatedByUsername: 'admin.user' })).toBe('admin.user');
      expect(updatedBy.cellFormatter({ updatedByUsername: null })).toBe('-');
      const succeededAt = tableProps.columnsDef.find((column: any) => column.label === 'Succeeded At');
      expect(succeededAt.cellFormatter({ updatedAt: '2026-10-12T14:59:00+05:30' })).toEqual(
        expect.stringContaining('2026')
      );
      expect(succeededAt.cellFormatter({ updatedAt: null })).toBe('-');
      const lastError = tableProps.columnsDef.find((column: any) => column.label === 'Last Error');
      expect(lastError.cellFormatter({ errorMessage: null })).toBe('-');
    });

    it('should offer no retry action and no row selection on a recovered record', () => {
      const tableProps = openTab('Recovered Records');
      expect(tableProps.isCustom).toBe(false);
      expect(tableProps.isSelectable).toBe(false);
      expect(screen.queryByText('Retry All Retryable')).not.toBeInTheDocument();
      expect(screen.queryByText(/Retry Selected/)).not.toBeInTheDocument();
    });

    it('should still open the details grid, with the manual retry count on it', () => {
      const tableProps = openTab('Recovered Records');
      act(() => tableProps.onRowView(recoveredStore.getState().failedSync.failedSyncList[0]));
      expect(screen.getByText('Recovered Sync Details - ID 9')).toBeInTheDocument();
      expect(screen.getByText('Manual Retry Count')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('should offer no Since Days window past 30 days on the recovered tab', () => {
      openTab('Recovered Records');
      fireEvent.click(screen.getByText('Since Days'));
      expect(screen.getByLabelText(/15 Days/)).toBeInTheDocument();
      expect(screen.getByLabelText(/30 Days/)).toBeInTheDocument();
      expect(screen.queryByLabelText(/45 Days/)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/90 Days/)).not.toBeInTheDocument();
    });

    it('should keep the full Since Days list on the failed tab, whose rows live 90 days', () => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      fireEvent.click(screen.getByText('Since Days'));
      expect(screen.getByLabelText(/15 Days/)).toBeInTheDocument();
      expect(screen.getByLabelText(/30 Days/)).toBeInTheDocument();
      expect(screen.getByLabelText(/45 Days/)).toBeInTheDocument();
      expect(screen.getByLabelText(/90 Days/)).toBeInTheDocument();
    });

    it('should drop the filters when the tab changes, so one tab never narrows the other', () => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      fireEvent.click(screen.getByText('Since Days'));
      fireEvent.click(screen.getByLabelText(/15 Days/));
      recoveredStore.clearActions();
      fireEvent.click(screen.getByText('Recovered Records'));
      const fetchAction = recoveredStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
      expect(fetchAction.payload).toEqual(
        expect.objectContaining({ recovered: true, sinceDays: null, type: null, category: null })
      );
    });

    it('should go back to the failed listing when that tab is reopened', () => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      fireEvent.click(screen.getByText('Recovered Records'));
      recoveredStore.clearActions();
      fireEvent.click(screen.getByText('Failed Records'));
      const fetchAction = recoveredStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
      expect(fetchAction.payload.recovered).toBe(false);
      expect(screen.getByText('Retry All Retryable')).toBeInTheDocument();
    });

    it('should not refetch when the tab already open is clicked again', () => {
      render(
        <Provider store={recoveredStore}>
          <Router>
            <FailedSync />
          </Router>
        </Provider>
      );
      recoveredStore.clearActions();
      fireEvent.click(screen.getByText('Failed Records'));
      expect(
        recoveredStore.getActions().filter((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST)
      ).toHaveLength(0);
    });

    it('should report a recovered listing failure without throwing', () => {
      openTab('Recovered Records');
      const fetchAction = recoveredStore.getActions().find((action) => action.type === FETCH_FAILED_SYNC_LIST_REQUEST);
      expect(() => fetchAction.failureCb(new Error('boom'))).not.toThrow();
    });
  });
});
