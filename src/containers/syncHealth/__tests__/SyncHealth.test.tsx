import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import SyncHealth from '../SyncHealth';
import { fetchUserSyncHealth } from '../../../services/offlineSyncAPI';
import toastCenter from '../../../utils/toastCenter';
import { FAILED_SYNC_ROLES } from '../../../constants/route';

jest.mock('../../../services/offlineSyncAPI');
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
  getErrorToastArgs: (_e: unknown, title: string, message: string) => [title, message]
}));

const mockFetch = fetchUserSyncHealth as jest.Mock;

// The Since Days filter (DetailCard/Filter) reads app type config off the store, even though the page
// otherwise holds all of its own state locally.
const mockStore = configureStore([]);
const store = mockStore({
  user: { user: { role: 'SUPER_USER' }, country: { id: 1 }, appTypes: [] },
  common: { labelName: null }
});

const base = {
  userId: 7,
  username: 'sk1',
  roles: ['SHASTIYA_KORMI'],
  status: 'HEALTHY',
  reasons: [],
  historyFrom: '2026-10-01T00:00:00Z',
  lastGoodUpload: '2026-11-27T10:00:00Z',
  lastDownload: '2026-11-27T11:00:00Z',
  failedUploads: 0,
  failedUploadsSinceDays: 7,
  firstTimeSyncs: 0,
  stuck: null,
  daily: [],
  devices: [{ deviceId: 'dev-1', appVersion: '1.10.0', lastSeen: '2026-11-27T11:00:00Z' }]
};

const renderPage = () =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/region/1/2/sync-health/7']}>
        <Routes>
          <Route path='/region/:regionId/:tenantId/sync-health/:userId' element={<SyncHealth />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

describe('SyncHealth', () => {
  afterEach(() => jest.clearAllMocks());

  it('asks the API for the user in the URL and shows a healthy banner', async () => {
    mockFetch.mockResolvedValue({ data: base });
    renderPage();

    expect(await screen.findByText('Syncing normally')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(7, null);
    expect(screen.getByText('dev-1')).toBeInTheDocument();
  });

  it('re-fetches with the chosen Since Days option and carries it on to the failed uploads link', async () => {
    mockFetch.mockResolvedValue({ data: { ...base, failedUploads: 3, failedUploadsSinceDays: 7 } });
    renderPage();
    await screen.findByText('Syncing normally');

    mockFetch.mockResolvedValue({ data: { ...base, failedUploads: 3, failedUploadsSinceDays: 30 } });
    fireEvent.click(screen.getByText('Since Days'));
    fireEvent.click(screen.getByText('30 Days'));

    expect(await screen.findByText('Failed uploads (last 30 days)')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenLastCalledWith(7, 30);
    expect(screen.getByRole('link', { name: '3' })).toHaveAttribute(
      'href',
      '/region/1/2/failed-sync?spiceUserId=7&sinceDays=30'
    );
    // The re-fetch this triggers must not unmount the filter: the option picked stays visibly selected.
    fireEvent.click(screen.getByText('Since Days'));
    expect(screen.getByRole('radio', { name: '30 Days' })).toBeChecked();
  });

  it('labels the first, middle and last day of the chart and gives each day a tooltip', async () => {
    const today = new Date().toISOString().slice(0, 10);
    mockFetch.mockResolvedValue({
      data: {
        ...base,
        daily: [{ day: today, uploads: 5, failedUploads: 0, downloads: 2, statusChecks: 0, firstTimeSyncs: 0 }]
      }
    });
    renderPage();
    await screen.findByText('Syncing normally');

    const todayLabel = new Date(`${today}T00:00:00Z`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC'
    });
    const axis = screen.getByRole('img', { name: 'Date axis' });
    expect(axis.querySelectorAll('text')).toHaveLength(3);
    expect(axis.textContent).toContain(todayLabel);

    // hovering shows the page's tooltip with the date and count, and leaving hides it
    fireEvent.mouseMove(screen.getByTestId(`bar-Records sent-${today}`), { clientX: 10, clientY: 20 });
    expect(screen.getByRole('tooltip')).toHaveTextContent(`${todayLabel}: 5 records sent`);
    fireEvent.mouseLeave(screen.getByTestId(`bar-Records sent-${today}`));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // a quiet day is still hoverable and reads zero
    const quiet = new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10);
    fireEvent.mouseMove(screen.getByTestId(`bar-Status checks-${quiet}`), { clientX: 10, clientY: 20 });
    expect(screen.getByRole('tooltip')).toHaveTextContent(': 0 status checks');
  });

  it('goes back in history when the page was reached from another page', async () => {
    mockFetch.mockResolvedValue({ data: base });
    window.history.replaceState({ idx: 1 }, '');
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/region/1/2/user', '/region/1/2/sync-health/7']} initialIndex={1}>
          <Routes>
            <Route path='/region/:regionId/:tenantId/user' element={<div>users list</div>} />
            <Route path='/region/:regionId/:tenantId/sync-health/:userId' element={<SyncHealth />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    fireEvent.click(await screen.findByRole('button', { name: /Back/ }));

    expect(await screen.findByText('users list')).toBeInTheDocument();
  });

  it('falls back to the users list when there is nothing to go back to', async () => {
    mockFetch.mockResolvedValue({ data: base });
    window.history.replaceState({ idx: 0 }, '');
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/region/1/2/sync-health/7']}>
          <Routes>
            <Route path='/region/:regionId/:tenantId/user' element={<div>users list</div>} />
            <Route path='/region/:regionId/:tenantId/sync-health/:userId' element={<SyncHealth />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    fireEvent.click(await screen.findByRole('button', { name: /Back/ }));

    expect(await screen.findByText('users list')).toBeInTheDocument();
  });

  it('explains a stuck user and links to their failed uploads', async () => {
    mockFetch.mockResolvedValue({
      data: {
        ...base,
        status: 'STUCK',
        reasons: ['STUCK', 'FAILED_UPLOADS'],
        failedUploads: 3,
        stuck: { since: '2026-11-02T16:35:00Z', checks: 239 }
      }
    });
    renderPage();

    expect(await screen.findByText('Sync is stuck')).toBeInTheDocument();
    expect(screen.getByText(/239 checks/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '3' })).toHaveAttribute(
      'href',
      '/region/1/2/failed-sync?spiceUserId=7&sinceDays=7'
    );
  });

  it('labels the failed-uploads count with the window it was counted over', async () => {
    mockFetch.mockResolvedValue({ data: { ...base, failedUploads: 3, failedUploadsSinceDays: 30 } });
    renderPage();

    expect(await screen.findByText('Failed uploads (last 30 days)')).toBeInTheDocument();
  });

  it('says so when the user is not an offline app user', async () => {
    mockFetch.mockRejectedValue({ response: { status: 400 } });
    renderPage();

    expect(await screen.findByText(/SK, PO, FO and CHCP users only/)).toBeInTheDocument();
    expect(toastCenter.error).not.toHaveBeenCalled();
  });

  it('shows an error toast for any other failure', async () => {
    mockFetch.mockRejectedValue({ response: { status: 500 } });
    renderPage();

    await waitFor(() => expect(toastCenter.error).toHaveBeenCalled());
  });
});

describe('SyncHealth entry points into Failed Sync (UHIS-3981)', () => {
  const BUTTON = 'View failed and recovered uploads';
  const FAILED_SYNC_HREF = '/region/1/2/failed-sync?spiceUserId=7&sinceDays=7';

  afterEach(() => jest.clearAllMocks());

  // The role lives at state.user.user.role. The page itself is the same for every role; only the links differ.
  const renderAs = (role?: string) =>
    render(
      <Provider
        store={mockStore({
          user: { user: role ? { role } : undefined, country: { id: 1 }, appTypes: [] },
          common: { labelName: null }
        })}
      >
        <MemoryRouter initialEntries={['/region/1/2/sync-health/7']}>
          <Routes>
            <Route path='/region/:regionId/:tenantId/sync-health/:userId' element={<SyncHealth />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

  const failedUploadsValue = () => screen.getByText('Failed uploads (last 7 days)').nextElementSibling as HTMLElement;

  it('shows the failed-uploads count to SUPER_ADMIN as plain text, not a link', async () => {
    mockFetch.mockResolvedValue({ data: { ...base, status: 'ATTENTION', reasons: ['FAILED_UPLOADS'], failedUploads: 3 } });
    renderAs('SUPER_ADMIN');

    expect(await screen.findByText('Failed uploads (last 7 days)')).toBeInTheDocument();
    expect(failedUploadsValue()).toHaveTextContent('3');
    expect(failedUploadsValue().querySelector('a')).toBeNull();
    expect(screen.queryByRole('link', { name: '3' })).not.toBeInTheDocument();
  });

  it('hides the Failed Sync button from SUPER_ADMIN and links nowhere near Failed Sync', async () => {
    mockFetch.mockResolvedValue({ data: { ...base, status: 'ATTENTION', reasons: ['FAILED_UPLOADS'], failedUploads: 3 } });
    const { container } = renderAs('SUPER_ADMIN');

    expect(await screen.findByText('Failed uploads (last 7 days)')).toBeInTheDocument();
    expect(screen.queryByText(BUTTON)).not.toBeInTheDocument();
    expect(container.querySelector('a[href*="failed-sync"]')).toBeNull();
  });

  it('shows SUPER_ADMIN a zero count as plain text with no button', async () => {
    mockFetch.mockResolvedValue({ data: base });
    renderAs('SUPER_ADMIN');

    expect(await screen.findByText('Failed uploads (last 7 days)')).toBeInTheDocument();
    expect(failedUploadsValue()).toHaveTextContent('0');
    expect(screen.queryByText(BUTTON)).not.toBeInTheDocument();
  });

  it('keeps the rest of the page for SUPER_ADMIN: banner, stuck details and devices', async () => {
    mockFetch.mockResolvedValue({
      data: {
        ...base,
        status: 'STUCK',
        reasons: ['STUCK', 'FAILED_UPLOADS'],
        failedUploads: 3,
        stuck: { since: '2026-11-02T16:35:00Z', checks: 239 }
      }
    });
    renderAs('SUPER_ADMIN');

    expect(await screen.findByText('Sync is stuck')).toBeInTheDocument();
    expect(screen.getByText(/239 checks/)).toBeInTheDocument();
    expect(screen.getByText('dev-1')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(7, null);
  });

  it('keeps the clickable count and the button for SUPER_USER', async () => {
    mockFetch.mockResolvedValue({ data: { ...base, status: 'ATTENTION', reasons: ['FAILED_UPLOADS'], failedUploads: 3 } });
    renderAs('SUPER_USER');

    expect(await screen.findByRole('link', { name: '3' })).toHaveAttribute('href', FAILED_SYNC_HREF);
    expect(screen.getByRole('link', { name: BUTTON })).toHaveAttribute('href', FAILED_SYNC_HREF);
  });

  // Links are driven by the same allow list as the Failed Sync route, so a role outside it never gets one.
  // (These roles cannot open Sync Health at all: its route is SU_SA. This only pins the rule.)
  it.each([['REGION_ADMIN'], ['HO'], [undefined]])(
    'shows %s no Failed Sync links, because it is outside the Failed Sync allow list',
    async (role) => {
      mockFetch.mockResolvedValue({ data: { ...base, status: 'ATTENTION', reasons: ['FAILED_UPLOADS'], failedUploads: 3 } });
      const { container } = renderAs(role);

      expect(await screen.findByText('Failed uploads (last 7 days)')).toBeInTheDocument();
      expect(failedUploadsValue()).toHaveTextContent('3');
      expect(container.querySelector('a[href*="failed-sync"]')).toBeNull();
      expect(screen.queryByText(BUTTON)).not.toBeInTheDocument();
    }
  );

  it.each(FAILED_SYNC_ROLES)('shows %s, a role in the Failed Sync allow list, both links', async (role) => {
    mockFetch.mockResolvedValue({ data: { ...base, status: 'ATTENTION', reasons: ['FAILED_UPLOADS'], failedUploads: 3 } });
    renderAs(role);

    expect(await screen.findByRole('link', { name: '3' })).toHaveAttribute('href', FAILED_SYNC_HREF);
    expect(screen.getByRole('link', { name: BUTTON })).toHaveAttribute('href', FAILED_SYNC_HREF);
  });

  it('keeps Super User as the only role in the Failed Sync allow list', () => {
    expect(FAILED_SYNC_ROLES).toEqual(['SUPER_USER']);
  });

  it('keeps the button for SUPER_USER even when nothing has failed, as before', async () => {
    mockFetch.mockResolvedValue({ data: base });
    renderAs('SUPER_USER');

    expect(await screen.findByRole('link', { name: BUTTON })).toHaveAttribute('href', FAILED_SYNC_HREF);
    expect(failedUploadsValue()).toHaveTextContent('0');
    expect(failedUploadsValue().querySelector('a')).toBeNull();
  });
});
