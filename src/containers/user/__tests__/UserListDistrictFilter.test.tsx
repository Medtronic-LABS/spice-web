import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { BrowserRouter as Router } from 'react-router-dom';
import UserList from '../UserList';
import { FETCH_HEALTH_FACILITY_USER_LIST_REQUEST } from '../../../store/healthFacility/actionTypes';
import { fetchTaggedDistricts } from '../../../services/districtAPI';
import ApiError from '../../../global/ApiError';

/**
 * UHIS-3339 - the District filter must show what the page is actually filtering by.
 *
 * Unlike UserList.test.tsx this file deliberately renders the REAL DetailCard and Filter. The defect
 * lives in the seam between them (the Filter keeps its own copy of the ticked options), which a mocked
 * Filter can never show.
 */

jest.mock('leaflet/dist/leaflet.css', () => ({}));

jest.mock('../../../components/userForm/UserForm', () => () => null);
jest.mock('../../../components/userForm/ViewSKUserDetails', () => () => null);
jest.mock('../../../components/modal/ModalForm', () => () => null);
jest.mock('../../../components/modal/ModalViewer', () => () => null);
jest.mock('../../../components/customTable/ConfirmationModalPopup', () => () => null);
jest.mock('../../../components/customTable/CustomTable', () => () => <div data-testid='mock-customTable' />);
jest.mock('../../../components/loader/Loader', () => () => null);

jest.mock('../../../utils/toastCenter', () => ({
  success: jest.fn(),
  error: jest.fn(),
  getErrorToastArgs: jest.fn(() => [])
}));

jest.mock('../../../containers/authentication/ResetPasswordFields', () => ({
  __esModule: true,
  default: () => null,
  generatePassword: jest.fn()
}));

jest.mock('../../../services/districtAPI', () => ({
  ...jest.requireActual('../../../services/districtAPI'),
  fetchTaggedDistricts: jest.fn(() =>
    Promise.resolve({
      data: {
        entityList: [
          { id: 5, name: 'Gazipur' },
          { id: 6, name: 'Dhaka' },
          { id: 7, name: 'Khulna' }
        ]
      }
    })
  )
}));

jest.mock('../../../services/userAPI', () => ({
  ...jest.requireActual('../../../services/userAPI'),
  fetchUserDeviceMapping: jest.fn(),
  deleteUserDeviceMapping: jest.fn()
}));

jest.mock('../../../hooks/tablePagination', () => ({
  useTablePaginationHook: jest.fn(() => ({
    listParams: { page: 1, rowsPerPage: 10, searchTerm: '' },
    handleSearch: jest.fn(),
    handlePage: jest.fn()
  }))
}));

jest.mock('../../../hooks/roleOptionsHook', () => ({
  useRoleOptions: jest.fn(() => ({ getRoleOptions: jest.fn() }))
}));

jest.mock('../../../hooks/appTypeBasedConfigs', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    appTypes: [],
    healthFacility: { s: 'Health Facility', p: 'Health Facilities' },
    district: { s: 'County', p: 'Counties' },
    chiefdom: { s: 'Sub County', p: 'Sub Counties' },
    userList: {
      filters: { available: true },
      activeToogle: { available: true },
      passwordPreference: { available: true }
    },
    // The selection-count badge only renders when the app type shows the filter icon.
    filterComponent: { filterIcon: { available: true } },
    isCommunity: false
  }))
}));

jest.mock('../../../global/sessionStorageServices', () => ({
  getItem: jest.fn(() => '1'),
  setItem: jest.fn(),
  removeItem: jest.fn()
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ tenantId: '1', healthFacilityId: undefined, districtId: undefined, chiefdomId: undefined }),
  useLocation: () => ({ pathname: '/tenant/1' })
}));

const initialState = {
  healthFacility: {
    healthFacilityUserList: [],
    hfTotal: 0,
    healthFacilityList: [],
    hfUsersLoading: false,
    hfUserDetailLoading: false,
    loading: false,
    peerSupervisorList: { list: [] },
    peerSupervisorLoading: false
  },
  user: {
    user: { country: { id: 1, appTypes: [] }, email: 'test@example.com', role: 'SUPER_ADMIN', appTypes: [] },
    isPasswordSet: true,
    timezoneList: [],
    userRoles: { SPICE: [], 'SPICE INSIGHTS': [] },
    chwList: []
  },
  common: { labelName: null }
};

const mockStore = configureStore([]);

const listRequests = (localStore: any) =>
  localStore.getActions().filter((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST);

const latestListRequest = (localStore: any) => listRequests(localStore).at(-1);

const forbidden = () => new ApiError({ name: '403', message: 'Forbidden' }, 403);

describe('UserList District filter (real DetailCard + Filter)', () => {
  let localStore: any;

  const districtHeader = () => screen.getByText('County').closest('.filter-container') as HTMLElement;
  const districtBadge = () => districtHeader().querySelector('.badge');
  const openDistrictDropdown = () => fireEvent.click(districtHeader());
  const districtOption = (name: string) => screen.getByLabelText(name) as HTMLInputElement;

  /** Resolves once the tagged-districts options are in the dropdown, i.e. the page has settled. */
  const renderUserList = async () => {
    render(
      <Provider store={localStore}>
        <Router>
          <UserList />
        </Router>
      </Provider>
    );
    openDistrictDropdown();
    await waitFor(() => expect(districtOption('Gazipur')).toBeInTheDocument());
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStore = mockStore(initialState);
  });

  it('sends exactly one user-list request on initial load', async () => {
    await renderUserList();

    expect(listRequests(localStore)).toHaveLength(1);
  });

  it('refetches exactly once per selection and keeps the dropdown mounted between selections', async () => {
    await renderUserList();
    const requestsBefore = listRequests(localStore).length;

    fireEvent.click(districtOption('Gazipur'));
    await waitFor(() => expect(latestListRequest(localStore).districtIds).toEqual([5]));
    expect(listRequests(localStore).length - requestsBefore).toBe(1);

    // No reopen needed: ordinary selections must not remount the filter.
    fireEvent.click(districtOption('Dhaka'));
    await waitFor(() => expect(latestListRequest(localStore).districtIds).toEqual([5, 6]));
    expect(listRequests(localStore).length - requestsBefore).toBe(2);
    expect(districtOption('Gazipur').checked).toBe(true);
    expect(districtOption('Dhaka').checked).toBe(true);
  });

  it('clears the ticked district, badge and select-all after a 403, with exactly one unfiltered refetch', async () => {
    await renderUserList();

    fireEvent.click(districtOption('Gazipur'));
    await waitFor(() => expect(latestListRequest(localStore).districtIds).toEqual([5]));
    expect(districtOption('Gazipur').checked).toBe(true);
    expect(within(districtHeader()).getByText('1')).toBeInTheDocument();

    const requestsBeforeRecovery = listRequests(localStore).length;
    const districtLoadsBeforeRecovery = (fetchTaggedDistricts as jest.Mock).mock.calls.length;

    act(() => {
      latestListRequest(localStore).failureCb(forbidden());
    });

    // Recovery: the eligible districts reload once, then the user list is unfiltered.
    await waitFor(() =>
      expect((fetchTaggedDistricts as jest.Mock).mock.calls.length - districtLoadsBeforeRecovery).toBe(1)
    );
    await waitFor(() => expect(districtBadge()).toBeNull());

    // The recovery request is the only new user-list request, and it carries no district filter.
    // Remounting the filter must not have added another one.
    await act(async () => {});
    expect(listRequests(localStore).length - requestsBeforeRecovery).toBe(1);
    expect(latestListRequest(localStore).districtIds).toEqual([]);
    expect((fetchTaggedDistricts as jest.Mock).mock.calls.length - districtLoadsBeforeRecovery).toBe(1);

    // The remounted dropdown is closed; reopening it shows nothing ticked.
    openDistrictDropdown();
    expect(districtOption('Gazipur').checked).toBe(false);
    expect(districtOption('Dhaka').checked).toBe(false);
    expect(districtOption('Select all').checked).toBe(false);
  });

  it('keeps working after recovery: a new selection is ticked, counted and sent once', async () => {
    await renderUserList();
    fireEvent.click(districtOption('Gazipur'));
    await waitFor(() => expect(latestListRequest(localStore).districtIds).toEqual([5]));
    act(() => {
      latestListRequest(localStore).failureCb(forbidden());
    });
    await waitFor(() => expect(districtBadge()).toBeNull());
    await act(async () => {});
    const requestsBefore = listRequests(localStore).length;

    openDistrictDropdown();
    fireEvent.click(districtOption('Khulna'));

    await waitFor(() => expect(latestListRequest(localStore).districtIds).toEqual([7]));
    expect(listRequests(localStore).length - requestsBefore).toBe(1);
    expect(districtOption('Khulna').checked).toBe(true);
    expect(within(districtHeader()).getByText('1')).toBeInTheDocument();
  });

  it('does not remount the district filter when a 403 arrives with nothing selected', async () => {
    await renderUserList();
    const requestsBefore = listRequests(localStore).length;

    act(() => {
      latestListRequest(localStore).failureCb(forbidden());
    });
    await act(async () => {});

    // Nothing to recover from: no reload, no extra request, dropdown still open.
    expect(fetchTaggedDistricts).toHaveBeenCalledTimes(1);
    expect(listRequests(localStore).length).toBe(requestsBefore);
    expect(districtOption('Gazipur')).toBeInTheDocument();
  });
});
