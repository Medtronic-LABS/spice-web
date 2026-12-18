import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { MemoryRouter } from 'react-router-dom';
import { BrowserRouter as Router } from 'react-router-dom';
import UserList from '../UserList';
import toastCenter, { getErrorToastArgs } from '../../../utils/toastCenter';
import {
  DELETE_HEALTH_FACILITY_USER_REQUEST,
  FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST,
  FETCH_HEALTH_FACILITY_USER_LIST_REQUEST,
  CREATE_HEALTH_FACILITY_USER_REQUEST,
  UPDATE_HEALTH_FACILITY_USER_REQUEST,
  FETCH_HEALTH_FACILITY_LIST_REQUEST,
  CLEAR_HEALTH_FACILITY_LIST,
  CLEAR_PEER_SUPERVISOR_LIST,
  CLEAR_VILLAGES_LIST_FROM_HF,
  FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_REQUEST,
  FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_SUCCESS
} from '../../../store/healthFacility/actionTypes';
import {
  CHANGE_PASSWORD_REQUEST,
  USER_FORGOT_PASSWORD_REQUEST,
  UPDATE_USER_STATUS_REQUEST,
  FETCH_CHW_LIST_REQUEST,
  REASSIGN_CHW_REQUEST,
  OFFLINE_SYNC_REQUEST,
  FETCH_USER_ROLES_REQUEST
} from '../../../store/user/actionTypes';
import APPCONSTANTS from '../../../constants/appConstants';
import { shastiyaKormiRole } from '../../../constants/roleConstants';
import { fetchTaggedDistricts } from '../../../services/districtAPI';
import { deleteUserDeviceMapping, fetchUserDeviceMapping } from '../../../services/userAPI';
import ApiError from '../../../global/ApiError';

jest.mock('leaflet/dist/leaflet.css', () => ({}));

const mockChildComponent = jest.fn();
jest.mock('../../../components/tableFilter/Filter', () => (props: any) => {
  mockChildComponent(props);
  return <div>child component</div>;
});

jest.mock('../../../components/userForm/UserForm', () => () => {
  return <div data-testid='mock-userForm'>child component</div>;
});

jest.mock('../../../assets/images/reset-password.svg', () => ({
  ReactComponent: () => <svg data-testid='password-change-icon'>PasswordChangeIcon</svg>
}));

const mockChildTableComponent = jest.fn();
jest.mock('../../../components/customTable/CustomTable', () => (props: any) => {
  mockChildTableComponent(props);
  return <div data-testid='mock-customTable'>child component</div>;
});

const mockModalFormCalls: any[] = [];
jest.mock('../../../components/modal/ModalForm', () => (props: any) => {
  mockModalFormCalls.push(props);
  return (
    <div data-testid={`mock-modalForm-${mockModalFormCalls.length}`}>
      modal form component - {mockModalFormCalls.length}
    </div>
  );
});

const mockModalViewerCalls: any[] = [];
jest.mock('../../../components/modal/ModalViewer', () => (props: any) => {
  mockModalViewerCalls.push(props);
  return props.show ? (
    <div data-testid='mock-modalViewer'>
      <span>{props.title}</span>
      <button data-testid='view-modal-close' onClick={props.handleCancel}>
        close
      </button>
      {props.children}
    </div>
  ) : null;
});

jest.mock('../../../components/userForm/ViewSKUserDetails', () => (props: any) => (
  <div data-testid='mock-viewSKUserDetails'>{props.user?.firstName}</div>
));

jest.mock('../../../components/customTable/ConfirmationModalPopup', () => (props: any) => {
  return (
    <div data-testid={`mock-confirmationModal-${props.isOpen}`}>
      {props.isOpen && (
        <>
          <span data-testid={`confirmation-message-${props.popupTitle}`}>{props.confirmationMessage}</span>
          <button onClick={props.handleCancel} data-testid='confirmation-cancel'>
            Cancel
          </button>
          <button onClick={props.handleSubmit} data-testid='confirmation-submit'>
            Submit
          </button>
          {props.customButtonLabel && (
            <button onClick={props.handleCustomButton} data-testid='confirmation-custom'>
              {props.customButtonLabel}
            </button>
          )}
        </>
      )}
    </div>
  );
});

jest.mock('../../../utils/toastCenter', () => ({
  success: jest.fn(),
  error: jest.fn(),
  getErrorToastArgs: jest.fn(() => [])
}));

jest.mock('../../../containers/authentication/ResetPasswordFields', () => ({
  __esModule: true,
  default: () => <div data-testid='reset-password-fields'>Reset Password Fields</div>,
  generatePassword: jest.fn((password: string) => `hashed_${password}`)
}));

jest.mock('../../../components/loader/Loader', () => () => <div data-testid='loader'>Loading...</div>);

// Latest props passed to DetailCard, so tests can inspect filters and trigger filter changes
const mockDetailCardProps: { current: any } = { current: null };
jest.mock('../../../components/detailCard/DetailCard', () => {
  return (props: any) => {
    mockDetailCardProps.current = props;
    const { children, onButtonClick, onSearch, buttonLabel, header } = props;
    return (
      <div data-testid='detail-card'>
        <h2>{header}</h2>
        <button onClick={onButtonClick}>{buttonLabel}</button>
        <input data-testid='search-input' onChange={(e) => onSearch && onSearch(e.target.value)} />
        {children}
      </div>
    );
  };
});

jest.mock('../../../services/districtAPI', () => ({
  ...jest.requireActual('../../../services/districtAPI'),
  fetchTaggedDistricts: jest.fn(() =>
    Promise.resolve({
      data: {
        entityList: [
          { id: 5, name: 'Gazipur' },
          { id: 6, name: 'Dhaka' }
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

const mockHandleSearch = jest.fn();
const mockHandlePage = jest.fn();
jest.mock('../../../hooks/tablePagination', () => ({
  useTablePaginationHook: jest.fn(() => ({
    listParams: {
      page: 1,
      rowsPerPage: 10,
      searchTerm: ''
    },
    handleSearch: mockHandleSearch,
    handlePage: mockHandlePage
  }))
}));

const stableGetRoleOptions = jest.fn();
jest.mock('../../../hooks/roleOptionsHook', () => {
  const mockGetRoleOptions = jest.fn();
  return {
    useRoleOptions: jest.fn(() => ({
      getRoleOptions: mockGetRoleOptions
    }))
  };
});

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
    isCommunity: false
  }))
}));

jest.mock('../../../global/sessionStorageServices', () => ({
  getItem: jest.fn(() => '1'),
  setItem: jest.fn(),
  removeItem: jest.fn()
}));

const mockUseParams = jest.fn(() => ({
  tenantId: '1',
  healthFacilityId: undefined,
  districtId: undefined,
  chiefdomId: undefined
}));

const mockUseLocation = jest.fn(() => ({
  pathname: '/tenant/1'
}));

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useParams: () => mockUseParams(),
    useLocation: () => mockUseLocation()
  };
});

const mockIHFUserGet = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  gender: 'Male',
  phoneNumber: '1234567890',
  username: 'johndoe@example.com',
  countryCode: '+1',
  active: true,
  roles: [
    {
      id: 1,
      name: 'Admin',
      displayName: 'Admin',
      groupName: 'SPICE',
      appTypes: []
    },
    {
      id: 2,
      name: 'User',
      displayName: 'User',
      groupName: 'SPICE',
      appTypes: []
    }
  ],
  tenantId: 100,
  villages: [101, 102, 103],
  supervisor: { id: 1, firstName: 'Jane', lastName: 'Smith' },
  organizations: [
    {
      formName: 'Health Organization',
      displayName: true,
      id: 1,
      name: 'Org1',
      parentOrganizationId: null,
      formDataId: 200
    }
  ],
  country: {
    id: 1,
    phoneNumberCode: '+1',
    name: 'United States',
    tenantId: 1001
  }
};

const mockCHWUser = {
  ...mockIHFUserGet,
  id: 2,
  roles: [
    {
      id: 3,
      name: 'CHW',
      displayName: 'CHW',
      groupName: 'SPICE',
      appTypes: []
    }
  ]
};

const mockPeerSupervisorUser = {
  ...mockIHFUserGet,
  id: 3,
  roles: [
    {
      id: 4,
      name: 'PEER_SUPERVISOR',
      displayName: 'Peer Supervisor',
      groupName: 'SPICE',
      appTypes: []
    }
  ]
};

const mockIRoleSPICEAdmin = {
  id: 1,
  name: 'SPICE Admin',
  level: 3,
  suiteAccessName: 'SPICE',
  displayName: 'SPICE Administrator',
  groupName: 'SPICE',
  tenantIds: [100, 101],
  appTypes: ['web', 'mobile']
};

const mockIGroupRoles = {
  SPICE: [mockIRoleSPICEAdmin],
  'SPICE INSIGHTS': []
};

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
    user: {
      country: { id: 1, appTypes: [] },
      email: 'test@example.com',
      role: 'SUPER_ADMIN',
      appTypes: []
    },
    isPasswordSet: true,
    timezoneList: [],
    userRoles: mockIGroupRoles,
    chwList: []
  },
  common: {
    labelName: null
  }
};

const mockStore = configureStore([]);
const store = mockStore(initialState);
const email = 'test@example.com';

const renderComponent = (localStore: any = store) => {
  return render(
    <Provider store={localStore}>
      <Router>
        <UserList />
      </Router>
    </Provider>
  );
};

const renderWithMemoryRouter = (localStore: any = store, initialEntries: string[] = ['/tenant/1']) => {
  return render(
    <Provider store={localStore}>
      <MemoryRouter initialEntries={initialEntries}>
        <UserList />
      </MemoryRouter>
    </Provider>
  );
};

describe('UserList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockModalFormCalls.length = 0;
    mockModalViewerCalls.length = 0;
    mockHandleSearch.mockClear();
    mockHandlePage.mockClear();
  });

  describe('District filter', () => {
    const getDistrictFilter = () =>
      mockDetailCardProps.current.onFilterData.find((filter: any) => filter.key === 'districtIds');

    const getLatestListRequest = (localStore: any) => {
      const listRequests = localStore
        .getActions()
        .filter((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST);
      return listRequests[listRequests.length - 1];
    };

    const getFacilityFilter = () => mockDetailCardProps.current.onFilterData.find((filter: any) => filter.isFacility);

    const getLatestHFListRequest = (localStore: any) => {
      const listRequests = localStore
        .getActions()
        .filter((action: any) => action.type === FETCH_HEALTH_FACILITY_LIST_REQUEST);
      return listRequests[listRequests.length - 1];
    };

    it('loads tagged districts into the district filter', async () => {
      renderComponent(store);
      await waitFor(() =>
        expect(getDistrictFilter().data).toEqual([
          { id: 5, name: 'Gazipur' },
          { id: 6, name: 'Dhaka' }
        ])
      );
      expect(fetchTaggedDistricts).toHaveBeenCalledTimes(1);
      expect(getDistrictFilter().isShow).toBe(true);
    });

    it('refetches users with the selected districtIds and resets to the first page', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));

      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([5]));
      expect(mockHandlePage).toHaveBeenCalledWith(1);
    });

    it('treats selecting every district as "no filter" and sends an empty districtIds list', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      // Selecting all available districts (id 5 and 6) must not forward the full id list - it should
      // be indistinguishable from "no filter" on the backend.
      act(() => mockDetailCardProps.current.onChange([5, 6], 'districtIds'));

      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([]));
    });

    it('clears the districtIds filter and refetches unfiltered', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([5]));

      act(() => mockDetailCardProps.current.onChange([], 'districtIds'));
      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([]));
    });

    it('sends both tenantIds and districtIds when the facility and district filters are combined', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));

      await waitFor(() => {
        const latest = getLatestListRequest(localStore);
        expect(latest.tenantIds).toEqual(['10']);
        expect(latest.districtIds).toEqual([5]);
      });
    });

    it('refetches the facility list scoped to the selected district', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));

      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([5]));
    });

    it('refetches every facility once the district filter is cleared', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([5]));

      act(() => mockDetailCardProps.current.onChange([], 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([]));
    });

    it('refetches every facility when every district is selected', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5, 6], 'districtIds'));

      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([]));
    });

    const selectDistrictWithFacilities = async (localStore: any, districtIds: number[], facilities: any[]) => {
      act(() => mockDetailCardProps.current.onChange(districtIds, 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual(districtIds));
      // Replay the facility-list fetch succeeding with the facilities available for that district.
      act(() =>
        getLatestHFListRequest(localStore).successCb({ healthFacilityList: facilities, total: facilities.length })
      );
    };

    it('keeps a facility selection that is still valid for the newly selected district', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      // The re-fetched list still contains the selected facility, so the selection must survive.
      await selectDistrictWithFacilities(localStore, [5], [{ id: 1, name: 'HF One', tenantId: 10 }]);

      await waitFor(() => {
        const latest = getLatestListRequest(localStore);
        expect(latest.tenantIds).toEqual(['10']);
        expect(latest.districtIds).toEqual([5]);
      });
      expect(getFacilityFilter().filterCount).toBe(1);
    });

    it('drops only the facilities missing from the list fetched for the new district', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.setSelectedFacility(['10', '20']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10', '20']));

      // Only facility 20 is available under the new district, so facility 10 is dropped.
      await selectDistrictWithFacilities(localStore, [5], [{ id: 2, name: 'HF Two', tenantId: 20 }]);

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['20']));
      expect(getFacilityFilter().filterCount).toBe(1);
    });

    it('clears the facility selection when none of the facilities are valid for the new district', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      await selectDistrictWithFacilities(localStore, [5], [{ id: 2, name: 'HF Two', tenantId: 20 }]);

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual([]));
      expect(getFacilityFilter().filterCount).toBe(0);
    });

    it('keeps the facility selection when the district filter is untouched', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));
      expect(getFacilityFilter().filterCount).toBe(1);
    });

    const countListRequests = (localStore: any) =>
      localStore.getActions().filter((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST).length;

    // Replays the unfiltered facility-list load, so the component knows which district each facility
    // belongs to before the district filter is touched.
    const loadAllFacilities = (localStore: any) =>
      act(() =>
        getLatestHFListRequest(localStore).successCb({
          healthFacilityList: [
            { id: 1, name: 'HF One', tenantId: 10, district: { id: 5 } },
            { id: 2, name: 'HF Two', tenantId: 20, district: { id: 6 } }
          ],
          total: 2
        })
      );

    it('sends exactly one user-list request when a district change invalidates the facility selection', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      const requestsBefore = countListRequests(localStore);
      // Facility 10 belongs to district 5, so moving to district 6 drops it. The drop has to happen
      // in the same update as the district change - otherwise a first request goes out with the
      // stale facility filter and a second follows once the facility list comes back.
      act(() => mockDetailCardProps.current.onChange([6], 'districtIds'));

      await waitFor(() => {
        const latest = getLatestListRequest(localStore);
        expect(latest.districtIds).toEqual([6]);
        expect(latest.tenantIds).toEqual([]);
      });
      expect(countListRequests(localStore) - requestsBefore).toBe(1);
    });

    it('sends exactly one user-list request when the facility selection survives a district change', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      const requestsBefore = countListRequests(localStore);
      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([5]));
      // The facility list for district 5 arrives and still offers facility 10 - the follow-up prune
      // must be a no-op rather than another round trip.
      act(() =>
        getLatestHFListRequest(localStore).successCb({
          healthFacilityList: [{ id: 1, name: 'HF One', tenantId: 10, district: { id: 5 } }],
          total: 1
        })
      );

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));
      expect(countListRequests(localStore) - requestsBefore).toBe(1);
    });

    it('ignores a facility-list response that arrives after a newer request', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      // District 5 is picked and its (slow) facility request goes out...
      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([5]));
      const staleRequest = getLatestHFListRequest(localStore);

      // ...then the user clears the district filter, superseding it.
      act(() => mockDetailCardProps.current.onChange([], 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([]));
      const requestsBefore = countListRequests(localStore);

      // The superseded response lands last. It must not become the dropdown's options, and it must
      // not prune the selection against facilities for a district that is no longer selected.
      act(() => staleRequest.successCb({ healthFacilityList: [{ id: 99, name: 'Stale HF', tenantId: 99 }], total: 1 }));

      expect(getFacilityFilter().data.map((facility: any) => facility.tenantId)).toEqual([10, 20]);
      expect(getFacilityFilter().filterCount).toBe(1);
      expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']);
      expect(countListRequests(localStore)).toBe(requestsBefore);
    });

    it('shows the facilities from the latest response once it arrives', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.onChange([6], 'districtIds'));
      await waitFor(() => expect(getLatestHFListRequest(localStore).districtIds).toEqual([6]));
      act(() =>
        getLatestHFListRequest(localStore).successCb({
          healthFacilityList: [{ id: 2, name: 'HF Two', tenantId: 20, district: { id: 6 } }],
          total: 1
        })
      );

      await waitFor(() => expect(getFacilityFilter().data.map((facility: any) => facility.id)).toEqual([2]));
    });

    it('does not refetch the facility list when the district filter stays empty', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      // The tagged-districts load clears the selection, but clearing an already-empty selection
      // must not kick off a second, identical facility fetch.
      expect(
        localStore.getActions().filter((action: any) => action.type === FETCH_HEALTH_FACILITY_LIST_REQUEST)
      ).toHaveLength(1);
    });

    it('hides the district filter and skips fetching on a district-scoped page', () => {
      const defaultParams = mockUseParams();
      mockUseParams.mockReturnValue({ ...defaultParams, districtId: '3' } as any);
      renderComponent(store);
      expect(getDistrictFilter().isShow).toBe(false);
      expect(fetchTaggedDistricts).not.toHaveBeenCalled();
      mockUseParams.mockReturnValue(defaultParams);
    });

    it('hides the district filter for Health Facility Admin', () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role: APPCONSTANTS.ROLES.HEALTH_FACILITY_ADMIN }
        }
      });
      renderComponent(localStore);
      expect(getDistrictFilter().isShow).toBe(false);
      expect(fetchTaggedDistricts).not.toHaveBeenCalled();
    });

    it('hides the district filter for roles outside the story (e.g. Chiefdom Admin)', () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role: APPCONSTANTS.ROLES.CHIEFDOM_ADMIN }
        }
      });
      renderComponent(localStore);
      expect(getDistrictFilter().isShow).toBe(false);
      expect(fetchTaggedDistricts).not.toHaveBeenCalled();
    });

    it('shows the district filter for Area Manager', async () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role: APPCONSTANTS.ROLES.AREA_MANAGER }
        }
      });
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().isShow).toBe(true));
      expect(fetchTaggedDistricts).toHaveBeenCalled();
    });

    it('shows the district filter for Divisional Manager', async () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role: APPCONSTANTS.ROLES.DIVISIONAL_MANAGER }
        }
      });
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().isShow).toBe(true));
      expect(fetchTaggedDistricts).toHaveBeenCalled();
    });

    it('shows the district filter for Head Office', async () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role: APPCONSTANTS.ROLES.HO }
        }
      });
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().isShow).toBe(true));
      expect(fetchTaggedDistricts).toHaveBeenCalled();
    });

    it('shows an error toast when loading tagged districts fails', async () => {
      (fetchTaggedDistricts as jest.Mock).mockRejectedValueOnce(new Error('network error'));
      renderComponent(store);
      await waitFor(() => expect(toastCenter.error).toHaveBeenCalled());
    });

    it('clears the stale selection and reloads districts on a 403 from the user list', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([5]));

      act(() => {
        getLatestListRequest(localStore).failureCb(new ApiError({ name: '403', message: 'Forbidden' }, 403));
      });

      await waitFor(() => expect(getLatestListRequest(localStore).districtIds).toEqual([]));
      expect(fetchTaggedDistricts).toHaveBeenCalledTimes(2);
    });

    it('clears the facility selection too on a 403 from the user list', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.onChange([5], 'districtIds'));
      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => {
        const latest = getLatestListRequest(localStore);
        expect(latest.districtIds).toEqual([5]);
        expect(latest.tenantIds).toEqual(['10']);
      });

      act(() => {
        getLatestListRequest(localStore).failureCb(new ApiError({ name: '403', message: 'Forbidden' }, 403));
      });

      // The facility was picked from a list scoped to a district the caller has just lost access
      // to, so leaving it applied would keep filtering the reloaded list by an unreachable facility.
      await waitFor(() => {
        const latest = getLatestListRequest(localStore);
        expect(latest.districtIds).toEqual([]);
        expect(latest.tenantIds).toEqual([]);
      });
      expect(getFacilityFilter().selectedTenantIds).toEqual([]);
    });

    it('clears a facility-only selection on a 403 from the user list', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));
      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));

      act(() => {
        getLatestListRequest(localStore).failureCb(new ApiError({ name: '403', message: 'Forbidden' }, 403));
      });

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual([]));
    });

    it('hands the facility filter the parent selection so the ticks match the request', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);
      await waitFor(() => expect(getDistrictFilter().data).toHaveLength(2));
      loadAllFacilities(localStore);

      act(() => mockDetailCardProps.current.setSelectedFacility(['10']));

      await waitFor(() => expect(getLatestListRequest(localStore).tenantIds).toEqual(['10']));
      // There is one source of truth: whatever the request filters on is what the dropdown ticks.
      expect(getFacilityFilter().selectedTenantIds).toEqual(['10']);
    });
  });

  describe('Component Rendering', () => {
    it('should render without crashing', async () => {
      renderWithMemoryRouter(store);
      expect(await screen.findByText(/Users/i, {}, { timeout: 10000 })).toBeInTheDocument();
    }, 15000);

    it('should render DetailCard with correct header and button', () => {
      renderComponent(store);
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Add User')).toBeInTheDocument();
    });

    it('should render CustomTable component', () => {
      renderComponent(store);
      expect(screen.getByTestId('mock-customTable')).toBeInTheDocument();
    });

    it('should show loader when hfUserDetailLoading is true', () => {
      const localStore = mockStore({
        ...initialState,
        healthFacility: { ...initialState.healthFacility, hfUserDetailLoading: true }
      });
      renderComponent(localStore);
      expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should show loader when loading is true', () => {
      const localStore = mockStore({
        ...initialState,
        healthFacility: { ...initialState.healthFacility, loading: true }
      });
      renderComponent(localStore);
      expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should show loader when peerSupervisorLoading is true', () => {
      const localStore = mockStore({
        ...initialState,
        healthFacility: { ...initialState.healthFacility, peerSupervisorLoading: true }
      });
      renderComponent(localStore);
      expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should show loader when healthFacilityUsersLoading (hfUsersLoading) is true', () => {
      const localStore = mockStore({
        ...initialState,
        healthFacility: { ...initialState.healthFacility, hfUsersLoading: true }
      });
      renderComponent(localStore);
      expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('does not render Loader when all loading states are false', () => {
      renderComponent(store);
      expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
    });
  });

  describe('Add User Functionality', () => {
    it('should open modal for adding a new user when Add User button is clicked', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          peerSupervisorList: { list: [] },
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const addButton = screen.getByText('Add User');
      expect(addButton).toBeInTheDocument();

      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId(`mock-modalForm-${mockModalFormCalls.length}`)).toBeInTheDocument();
      });
    });

    it('should dispatch clearBranchesByUnion when Add User button is clicked', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          peerSupervisorList: { list: [] },
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);
      const addButton = screen.getByText('Add User');
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(localStore.getActions().some((a: any) => a.type === 'CLEAR_BRANCHES_BY_UNION')).toBe(true);
      });
    });

    it('should handle successful user creation', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          peerSupervisorList: { list: [] },
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const addButton = screen.getByText('Add User');
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockModalFormCalls[0]).toBeDefined();
      });

      const modalForm: any = mockModalFormCalls[0];
      modalForm.handleFormSubmit({
        users: [
          {
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            roles: [{ groupName: 'SPICE' }]
          }
        ]
      });

      const actions = localStore.getActions();
      const mockCreateHFUser = actions.find((action: any) => action.type === CREATE_HEALTH_FACILITY_USER_REQUEST);

      if (mockCreateHFUser) {
        mockCreateHFUser.successCb();
        mockCreateHFUser.failureCb((error: Error) => {
          expect(toastCenter.error).toHaveBeenCalledWith(
            ...getErrorToastArgs(error, APPCONSTANTS.OOPS, APPCONSTANTS.HEALTH_FACILITY_USER_CREATE_ERROR)
          );
        });
        const successCbSpy: any = jest.spyOn(mockCreateHFUser, 'successCb');
        const failureCbSpy: any = jest.spyOn(mockCreateHFUser, 'failureCb');
        successCbSpy();
        failureCbSpy();
        expect(failureCbSpy).toHaveBeenCalled();
        expect(successCbSpy).toHaveBeenCalled();
      }
    });
  });

  describe('Delete user permission', () => {
    const renderWithRole = (role: string) => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { ...initialState.user.user, role }
        }
      });
      renderComponent(localStore);
      return mockChildTableComponent.mock.calls[0][0];
    };

    it.each([APPCONSTANTS.ROLES.SUPER_USER, APPCONSTANTS.ROLES.SUPER_ADMIN])(
      'enables delete for %s',
      (role: string) => {
        expect(renderWithRole(role).isDelete).toBe(true);
      }
    );

    it.each([
      APPCONSTANTS.ROLES.HEALTH_FACILITY_ADMIN,
      APPCONSTANTS.ROLES.CHIEFDOM_ADMIN,
      APPCONSTANTS.ROLES.AREA_MANAGER,
      APPCONSTANTS.ROLES.DIVISIONAL_MANAGER,
      APPCONSTANTS.ROLES.HO
    ])('disables delete for %s', (role: string) => {
      expect(renderWithRole(role).isDelete).toBe(false);
    });
  });

  describe('View SK User Functionality', () => {
    const skUserRow = {
      id: 42,
      firstName: 'Jahanara',
      organizations: [{ id: 1 }],
      roles: [{ name: shastiyaKormiRole }]
    };

    it('should fetch user details and SS users, then open the view modal on view icon click', async () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      expect(mockCustomTable.isView).toBe(true);

      mockCustomTable.onRowView(skUserRow);

      const actions = localStore.getActions();
      const detailAction = actions.find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST);
      expect(detailAction).toBeDefined();
      expect(detailAction?.id).toBe(42);

      // Modal is not shown until the detail fetch succeeds
      expect(screen.queryByTestId('mock-modalViewer')).not.toBeInTheDocument();

      act(() => {
        detailAction.successCb({ ...skUserRow, villages: [{ id: 10, name: 'Village A' }] });
      });

      const fetchSSAction = localStore
        .getActions()
        .find((action: any) => action.type === FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_REQUEST);
      expect(fetchSSAction).toBeDefined();
      expect(fetchSSAction?.shasthyaKormiIds).toEqual(['42']);
      // The view fetches deleted SS too so the "removed SS" section can be shown
      expect(fetchSSAction?.includeDeleted).toBe(true);

      // The SK's union sub-villages are fetched for the coverage/history sections
      const fetchSubVillagesAction = localStore
        .getActions()
        .find((action: any) => action.type === 'FETCH_SUB_VILLAGES_REQUEST');
      expect(fetchSubVillagesAction).toBeDefined();
      expect(fetchSubVillagesAction?.villageIds).toEqual([10]);
      expect(typeof fetchSubVillagesAction?.failureCb).toBe('function');

      expect(screen.getByTestId('mock-modalViewer')).toBeInTheDocument();
      expect(screen.getByText('View SK User')).toBeInTheDocument();
      expect(screen.getByTestId('mock-viewSKUserDetails')).toHaveTextContent('Jahanara');
    });

    it('should close the view modal on cancel and clear shared sub-villages', () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onRowView(skUserRow);
      const detailAction = localStore
        .getActions()
        .find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST);
      act(() => {
        detailAction.successCb(skUserRow);
      });
      expect(screen.getByTestId('mock-modalViewer')).toBeInTheDocument();

      localStore.clearActions();
      fireEvent.click(screen.getByTestId('view-modal-close'));
      expect(screen.queryByTestId('mock-modalViewer')).not.toBeInTheDocument();
      expect(localStore.getActions()).toContainEqual({
        type: 'FETCH_SUB_VILLAGES_SUCCESS',
        payload: []
      });
    });

    it('should show error toast when sub-village fetch fails from view modal', () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onRowView(skUserRow);
      const detailAction = localStore
        .getActions()
        .find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST);
      act(() => {
        detailAction.successCb({ ...skUserRow, villages: [{ id: 10, name: 'Village A' }] });
      });

      const fetchSubVillagesAction = localStore
        .getActions()
        .find((action: any) => action.type === 'FETCH_SUB_VILLAGES_REQUEST');
      fetchSubVillagesAction.failureCb(new Error('sub-villages failed'));
      expect(toastCenter.error).toHaveBeenCalled();
    });

    it('should show error toast when user detail fetch fails', () => {
      const localStore = mockStore(initialState);
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onRowView(skUserRow);
      const detailAction = localStore
        .getActions()
        .find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST);
      detailAction.failureCb(new Error('fetch failed'));
      expect(toastCenter.error).toHaveBeenCalled();
      expect(screen.queryByTestId('mock-modalViewer')).not.toBeInTheDocument();
    });

    it('should hide the view icon for users without the SHASTIYA_KORMI role', () => {
      renderComponent(store);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      expect(mockCustomTable.actionFormatter.hideViewIcon({ roles: [{ name: 'HEALTH_FACILITY_ADMIN' }] })).toBe(true);
      expect(mockCustomTable.actionFormatter.hideViewIcon({ roles: [{ name: shastiyaKormiRole }] })).toBe(false);
      expect(mockCustomTable.actionFormatter.hideViewIcon({})).toBe(true);
    });
  });

  describe('Delete User Functionality', () => {
    it('should call deleteHFUserRequest and show success message on successful deletion for regular user', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onDeleteClick({ data: { id: 1, organizations: [{ id: 1 }], roles: [{ name: 'Admin' }] } });

      const actions = localStore.getActions();
      const mockUserDelete = actions.find((action: any) => action.type === DELETE_HEALTH_FACILITY_USER_REQUEST);

      if (mockUserDelete) {
        mockUserDelete.successCb();
        mockUserDelete.failureCb((error: Error) => {
          expect(toastCenter.error).toHaveBeenCalledWith(
            ...getErrorToastArgs(error, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DELETE_FAIL)
          );
        });
        const successCbSpy: any = jest.spyOn(mockUserDelete, 'successCb');
        const failureCbSpy: any = jest.spyOn(mockUserDelete, 'failureCb');
        successCbSpy();
        failureCbSpy();
        expect(failureCbSpy).toHaveBeenCalled();
        expect(successCbSpy).toHaveBeenCalled();
      }
    });

    it('should delete a SHASTIYA_KORMI user in a single request without a separate Shasthya Shebika delete', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onDeleteClick({
        data: {
          id: 42,
          organizations: [{ id: 1 }],
          roles: [{ name: 'SHASTIYA_KORMI' }]
        }
      });

      const actions = localStore.getActions();

      // The backend cascade-deletes the SS as part of user-remove, so the client must not fetch
      // them to delete them itself: doing so wipes the SS even when the user deletion later fails.
      expect(actions.find((action: any) => action.type === FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_REQUEST)).toBeUndefined();

      const deleteUserAction = actions.find((action: any) => action.type === DELETE_HEALTH_FACILITY_USER_REQUEST);
      expect(deleteUserAction).toBeDefined();
      expect(deleteUserAction?.data.id).toBe(42);
      expect(deleteUserAction?.data.tenantIds).toEqual([1]);
    });

    it('should show the delete failure toast when deleting a SHASTIYA_KORMI user fails', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onDeleteClick({
        data: {
          id: 42,
          organizations: [{ id: 1 }],
          roles: [{ name: 'SHASTIYA_KORMI' }]
        }
      });

      const actions = localStore.getActions();
      const deleteUserAction = actions.find((action: any) => action.type === DELETE_HEALTH_FACILITY_USER_REQUEST);
      expect(deleteUserAction).toBeDefined();

      const error = new Error('Failed to delete user');
      deleteUserAction.failureCb(error);

      expect(toastCenter.error).toHaveBeenCalledWith(
        ...getErrorToastArgs(error, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DELETE_FAIL)
      );
    });
  });

  describe('Edit User Functionality', () => {
    it('should handle openEditModal for edit without village-based roles', async () => {
      renderComponent(store);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const postData = {
        roles: [{ groupName: 'SPICE' }]
      };
      mockCustomTable.onRowEdit(postData);
      await waitFor(() => {
        expect(mockModalFormCalls.length).toBeGreaterThan(0);
      });
      expect(screen.getByTestId(`mock-modalForm-${mockModalFormCalls.length}`)).toBeInTheDocument();
    });

    it('should seed shasthyaShebikaByKormiId from the user detail response instead of firing a second request', async () => {
      const localStore = mockStore({ ...initialState });
      renderComponent(localStore);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onRowEdit({ id: 42, roles: [{ name: 'SHASTIYA_KORMI', groupName: 'SPICE' }] });
      let actions = localStore.getActions();
      const mockFetchDetailsType = actions.find(
        (action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST
      );
      expect(mockFetchDetailsType).toBeDefined();
      const ssList = [{ id: 10, name: 'SSUser1', ssId: 'SS01' }];
      mockFetchDetailsType.successCb({
        id: 42,
        roles: [{ name: 'SHASTIYA_KORMI', groupName: 'SPICE' }],
        shasthyaShebikas: ssList
      });

      actions = localStore.getActions();
      const fetchSSByKormiRequestAction = actions.find(
        (action: any) => action.type === FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_REQUEST
      );
      expect(fetchSSByKormiRequestAction).toBeUndefined();

      const fetchSSByKormiSuccessAction = actions.find(
        (action: any) => action.type === FETCH_SHASTHYA_SHEBIKA_BY_KORMI_ID_SUCCESS
      );
      expect(fetchSSByKormiSuccessAction).toBeDefined();
      expect(fetchSSByKormiSuccessAction?.payload).toEqual({ 42: ssList });
    });

    it('should handle openEditModal for edit with village-based roles', async () => {
      const localStore = mockStore({
        ...initialState
      });
      renderComponent(localStore);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const postData = {
        id: 1,
        roles: [{ name: 'CHW' }, { groupName: 'SPICE' }]
      };
      mockCustomTable.onRowEdit(postData);
      const actions = localStore.getActions();
      const mockFetchDetailsType = actions.find(
        (action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST
      );

      if (mockFetchDetailsType) {
        mockFetchDetailsType.successCb({
          id: 1,
          roles: [{ name: 'CHW' }, { groupName: 'SPICE' }],
          supervisor: { firstName: 'John', lastName: 'Doe' }
        });

        mockFetchDetailsType.failureCb((error: Error) => {
          expect(toastCenter.error).toHaveBeenCalledWith(
            ...getErrorToastArgs(error, APPCONSTANTS.OOPS, APPCONSTANTS.USER_DETAIL_FETCH_FAIL)
          );
        });
        const successCbSpy: any = jest.spyOn(mockFetchDetailsType, 'successCb');
        const failureCbSpy: any = jest.spyOn(mockFetchDetailsType, 'failureCb');
        successCbSpy({
          id: 1,
          roles: [{ name: 'CHW' }, { groupName: 'SPICE' }],
          supervisor: { firstName: 'John', lastName: 'Doe' }
        });
        failureCbSpy(new Error('fetch failed'));
        expect(failureCbSpy).toHaveBeenCalled();
        expect(successCbSpy).toHaveBeenCalled();
      }

      await waitFor(() => {
        expect(mockModalFormCalls.length).toBeGreaterThan(0);
      });
      expect(screen.getByTestId(`mock-modalForm-${mockModalFormCalls.length}`)).toBeInTheDocument();
    });

    it('should handle user update successfully', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          peerSupervisorList: { list: [] },
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onRowEdit({ id: 1, roles: [{ groupName: 'SPICE' }] });

      await waitFor(() => {
        expect(mockModalFormCalls[0]).toBeDefined();
      });

      const modalForm: any = mockModalFormCalls[0];
      modalForm.handleFormSubmit({
        users: [
          {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            roles: [{ groupName: 'SPICE' }]
          }
        ]
      });

      const actions = localStore.getActions();
      const mockUpdateHFUser = actions.find((action: any) => action.type === UPDATE_HEALTH_FACILITY_USER_REQUEST);

      if (mockUpdateHFUser) {
        mockUpdateHFUser.successCb();
        mockUpdateHFUser.failureCb((error: Error) => {
          expect(toastCenter.error).toHaveBeenCalledWith(
            ...getErrorToastArgs(error, APPCONSTANTS.OOPS, APPCONSTANTS.HEALTH_FACILITY_USER_UPDATE_ERROR)
          );
        });
        const successCbSpy: any = jest.spyOn(mockUpdateHFUser, 'successCb');
        const failureCbSpy: any = jest.spyOn(mockUpdateHFUser, 'failureCb');
        successCbSpy();
        failureCbSpy();
        expect(failureCbSpy).toHaveBeenCalled();
        expect(successCbSpy).toHaveBeenCalled();
      }
    });

    describe('shasthyaShebikas payload', () => {
      const ssUsersFixture = [
        {
          ssId: { id: 1, name: 'SS01' },
          name: 'SS User',
          phoneNumber: '+1234567890',
          subVillages: [{ id: 10 }]
        }
      ];

      const submitEditUser = async (formData: { users: any[]; ssUsers?: any[] }) => {
        const localStore = mockStore({
          user: {
            user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
            countryList: [],
            userRoles: mockIGroupRoles,
            chwList: []
          },
          healthFacility: {
            healthFacilityUserList: [mockIHFUserGet],
            healthFacilityList: [],
            hfTotal: 0,
            peerSupervisorList: { list: [] },
            hfUserDetailLoading: false,
            hfUsersLoading: false,
            loading: false,
            peerSupervisorLoading: false
          },
          common: { labelName: null }
        });

        renderComponent(localStore);
        const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
        mockCustomTable.onRowEdit({ id: 1, roles: [{ groupName: 'SPICE' }] });

        await waitFor(() => {
          expect(mockModalFormCalls[0]).toBeDefined();
        });

        mockModalFormCalls[0].handleFormSubmit(formData);
        return localStore.getActions().find((action: any) => action.type === UPDATE_HEALTH_FACILITY_USER_REQUEST);
      };

      it('omits shasthyaShebikas for non-SK role', async () => {
        const action = await submitEditUser({
          users: [
            {
              id: 1,
              firstName: 'John',
              lastName: 'Doe',
              username: 'johndoe',
              role: { name: 'CHW' },
              roles: [{ groupName: 'SPICE' }]
            }
          ],
          ssUsers: ssUsersFixture
        });
        expect(action?.data).toBeDefined();
        expect(action?.data).not.toHaveProperty('shasthyaShebikas');
      });

      it('includes shasthyaShebikas for SK role with SS data', async () => {
        const action = await submitEditUser({
          users: [
            {
              id: 1,
              firstName: 'John',
              lastName: 'Doe',
              username: 'johndoe',
              role: { name: shastiyaKormiRole },
              roles: [{ groupName: 'SPICE' }]
            }
          ],
          ssUsers: ssUsersFixture
        });
        expect(action?.data.shasthyaShebikas).toEqual([
          {
            name: 'SS User',
            phoneNumber: '+1234567890',
            ssId: 'SS01',
            subVillageIds: ['10'],
            isActive: true
          }
        ]);
      });

      it('includes empty shasthyaShebikas for SK role when ssUsers is cleared', async () => {
        const action = await submitEditUser({
          users: [
            {
              id: 1,
              firstName: 'John',
              lastName: 'Doe',
              username: 'johndoe',
              role: { name: shastiyaKormiRole },
              roles: [{ groupName: 'SPICE' }]
            }
          ],
          ssUsers: []
        });
        expect(action?.data.shasthyaShebikas).toEqual([]);
      });
    });
  });

  describe('Change Password Functionality', () => {
    it('should handle change password button click', async () => {
      renderComponent(store);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onCustomConfirmed({
        id: 1,
        username: 'test@example.com'
      });
      await waitFor(() => {
        expect(mockModalFormCalls.length).toBeGreaterThan(0);
      });
      expect(screen.getByTestId(`mock-modalForm-${mockModalFormCalls.length}`)).toBeInTheDocument();
    });

    it('should handle change password submit correctly', () => {
      renderComponent(store);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onCustomConfirmed({
        id: 1,
        username: 'test@example.com'
      });

      const changePasswordModal = mockModalFormCalls[mockModalFormCalls.length - 1];

      if (changePasswordModal) {
        changePasswordModal.handleFormSubmit({
          userPreference: { passwordChange: APPCONSTANTS.PASSWORD_VALUES.CHANGE_PASSWORD },
          newPassword: 'newPassword'
        });

        const actions = store.getActions();
        const mockChangePassword = actions.find((action: any) => action.type === CHANGE_PASSWORD_REQUEST);

        if (mockChangePassword && mockChangePassword.data) {
          mockChangePassword.data.successCB();
          mockChangePassword.data.failureCb((error: Error) => {
            expect(toastCenter.error).toHaveBeenCalledWith(
              ...getErrorToastArgs(error, APPCONSTANTS.ERROR, APPCONSTANTS.PASSWORD_CHANGE_FAILED)
            );
          });

          const successCBSpy: any = jest.spyOn(mockChangePassword.data, 'successCB');
          const failureCbSpy: any = jest.spyOn(mockChangePassword.data, 'failureCb');
          successCBSpy();
          failureCbSpy();
          expect(failureCbSpy).toHaveBeenCalled();
          expect(successCBSpy).toHaveBeenCalled();
        }
      }
    });

    it('should handle send email password reset', () => {
      renderComponent(store);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      mockCustomTable.onCustomConfirmed({
        id: 1,
        username: 'test@example.com'
      });

      const changePasswordModal = mockModalFormCalls[mockModalFormCalls.length - 1];

      if (changePasswordModal) {
        changePasswordModal.handleFormSubmit({
          userPreference: { passwordChange: APPCONSTANTS.PASSWORD_VALUES.SEND_EMAIL }
        });

        const actions = store.getActions();
        const mockForgotPassword = actions.find((action: any) => action.type === USER_FORGOT_PASSWORD_REQUEST);

        if (mockForgotPassword && mockForgotPassword.data) {
          mockForgotPassword.data.successCB();
          const successCBSpy: any = jest.spyOn(mockForgotPassword.data, 'successCB');
          successCBSpy();
          expect(successCBSpy).toHaveBeenCalled();
        }
      }
    });
  });

  describe('User Activation/Deactivation', () => {
    it('should handle user activation', () => {
      const localStore = mockStore({
        ...initialState,
        user: { ...initialState.user, chwList: [] }
      });
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const userData = { ...mockIHFUserGet, active: false };
      mockCustomTable.onActivateClick(userData);

      const actions = localStore.getActions();
      const mockUpdateStatus = actions.find((action: any) => action.type === UPDATE_USER_STATUS_REQUEST);

      if (mockUpdateStatus) {
        mockUpdateStatus.successCb();
        mockUpdateStatus.failureCb((error: Error) => {
          expect(toastCenter.error).toHaveBeenCalledWith(
            ...getErrorToastArgs(error, APPCONSTANTS.ERROR, APPCONSTANTS.USER_STATUS_UPDATE_FAILED)
          );
        });
        const successCbSpy: any = jest.spyOn(mockUpdateStatus, 'successCb');
        const failureCbSpy: any = jest.spyOn(mockUpdateStatus, 'failureCb');
        successCbSpy();
        failureCbSpy();
        expect(failureCbSpy).toHaveBeenCalled();
        expect(successCbSpy).toHaveBeenCalled();
      }
    });

    it('should fetch fresh user detail before opening the CHW activate modal, instead of using stale list-row villages', () => {
      const localStore = mockStore({
        ...initialState,
        user: { ...initialState.user, chwList: [] }
      });
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const chwUserData = {
        id: 5,
        tenantId: 100,
        active: false,
        roles: [{ name: 'CHW' }]
      };
      mockCustomTable.onActivateClick(chwUserData);

      let actions = localStore.getActions();
      const fetchCHWListAction = actions.find((action: any) => action.type === FETCH_CHW_LIST_REQUEST);
      expect(fetchCHWListAction).toBeDefined();
      act(() => {
        fetchCHWListAction.payload.successCb({ entityList: [] });
      });

      const submitButton = screen.queryByTestId('confirmation-submit');
      expect(submitButton).toBeInTheDocument();
      act(() => {
        fireEvent.click(submitButton as HTMLElement);
      });

      actions = localStore.getActions();
      const fetchUserDetailAction = actions.find(
        (action: any) => action.type === FETCH_HEALTH_FACILITY_USER_DETAIL_REQUEST
      );
      expect(fetchUserDetailAction).toBeDefined();
      expect(fetchUserDetailAction?.id).toEqual(5);
    });
  });

  it('keeps every row action in its own column', () => {
    renderComponent();
    expect(mockChildTableComponent.mock.calls[0][0].fixedIconPositions).toBe(true);
  });

  describe('Sync Health icon', () => {
    const findSyncHealthIcon = (role: string, params: Record<string, string | undefined>) => {
      mockUseParams.mockReturnValue(params);
      renderComponent(
        mockStore({ ...initialState, user: { ...initialState.user, user: { ...initialState.user.user, role } } })
      );
      const icons = mockChildTableComponent.mock.calls[0][0].extraActionIcons as any[];
      return icons.find((icon) => icon.key === 'sync-health');
    };

    // Put the file's default route params back, so later tests render as before.
    const defaultParams = mockUseParams();
    afterEach(() => mockUseParams.mockReturnValue(defaultParams));

    it.each(['SHASTIYA_KORMI', 'PO', 'FO', 'CHCP'])(
      'shows the Sync Health icon for %s users to a super admin',
      (userRole) => {
        const icon = findSyncHealthIcon(APPCONSTANTS.ROLES.SUPER_ADMIN, { regionId: '1', tenantId: '2' });
        expect(icon.title).toBe('Sync Health');
        expect(icon.hideIcon({ roles: [{ name: userRole }] })).toBe(false);
      }
    );

    it('hides the Sync Health icon for users that never sync from the app', () => {
      const icon = findSyncHealthIcon(APPCONSTANTS.ROLES.SUPER_ADMIN, { regionId: '1', tenantId: '2' });
      expect(icon.hideIcon({ roles: [{ name: 'NURSE' }] })).toBe(true);
      expect(icon.hideIcon({})).toBe(true);
    });

    it.each([APPCONSTANTS.ROLES.AREA_MANAGER, APPCONSTANTS.ROLES.HEALTH_FACILITY_ADMIN])(
      'does not offer the Sync Health icon to %s',
      (role) => {
        expect(findSyncHealthIcon(role, { regionId: '1', tenantId: '2' })).toBeUndefined();
      }
    );

    it('does not offer the Sync Health icon where the route has no region', () => {
      expect(findSyncHealthIcon(APPCONSTANTS.ROLES.SUPER_ADMIN, {})).toBeUndefined();
    });
  });

  describe('Mobile Device Mapping', () => {
    const nurseRow = { id: 7, username: 'nurse@example.com', roles: [{ name: 'NURSE' }] };
    const device = { name: 'Galaxy Tab', model: 'SM-T225', type: 'Tablet', deviceId: 'abc-123' };
    // scripts/test.js loads .env into process.env, so the flag is set explicitly here instead of
    // inheriting whatever the developer happens to have in their untracked .env (UHIS-3443).
    const originalDeviceBindingFlag = process.env.REACT_APP_DEVICE_BINDING_ENABLED;

    beforeEach(() => {
      process.env.REACT_APP_DEVICE_BINDING_ENABLED = 'true';
    });

    afterAll(() => {
      if (originalDeviceBindingFlag === undefined) {
        delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
      } else {
        process.env.REACT_APP_DEVICE_BINDING_ENABLED = originalDeviceBindingFlag;
      }
    });

    const renderWithRole = (role: string) => {
      renderComponent(
        mockStore({ ...initialState, user: { ...initialState.user, user: { ...initialState.user.user, role } } })
      );
      return mockChildTableComponent.mock.calls[0][0].extraActionIcons;
    };

    const openDeviceModal = async () => {
      const [mobileDeviceIcon] = renderWithRole(APPCONSTANTS.ROLES.SUPER_ADMIN);
      act(() => {
        mobileDeviceIcon.onClick(nurseRow);
      });
      await waitFor(() => expect(fetchUserDeviceMapping).toHaveBeenCalledWith(7));
    };

    it.each([
      'NURSE',
      'SHASTIYA_KORMI',
      'PO',
      'FO',
      'CHCP',
      'HE',
      'TECHNICAL_TELECOUNSELOR',
      'NON_TECHNICAL_TELECOUNSELOR'
    ])('shows the mobile device icon for %s users', (userRole: string) => {
      const [mobileDeviceIcon] = renderWithRole(APPCONSTANTS.ROLES.SUPER_ADMIN);
      expect(mobileDeviceIcon.title).toBe('Mobile Device');
      expect(mobileDeviceIcon.hideIcon({ roles: [{ name: userRole }] })).toBe(false);
    });

    it('hides the mobile device icon for non-mobile users', () => {
      const [mobileDeviceIcon] = renderWithRole(APPCONSTANTS.ROLES.SUPER_ADMIN);
      expect(mobileDeviceIcon.hideIcon({ roles: [{ name: 'AREA_MANAGER' }] })).toBe(true);
      expect(mobileDeviceIcon.hideIcon({})).toBe(true);
    });

    it.each([
      APPCONSTANTS.ROLES.SUPER_USER,
      APPCONSTANTS.ROLES.SUPER_ADMIN,
      APPCONSTANTS.ROLES.AREA_MANAGER,
      APPCONSTANTS.ROLES.DIVISIONAL_MANAGER
    ])('offers the mobile device icon to %s', (role: string) => {
      expect(renderWithRole(role)).toHaveLength(1);
    });

    it.each([APPCONSTANTS.ROLES.HEALTH_FACILITY_ADMIN, APPCONSTANTS.ROLES.CHIEFDOM_ADMIN, APPCONSTANTS.ROLES.HO])(
      'does not offer the mobile device icon to %s',
      (role: string) => {
        expect(renderWithRole(role)).toHaveLength(0);
      }
    );

    it.each([
      ['unset', undefined],
      ['false', 'false'],
      ['an unexpected value', 'yes']
    ])('hides the mobile device icon from every role when the device binding flag is %s', (_label, flagValue) => {
      if (flagValue === undefined) {
        delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
      } else {
        process.env.REACT_APP_DEVICE_BINDING_ENABLED = flagValue;
      }

      expect(renderWithRole(APPCONSTANTS.ROLES.SUPER_ADMIN)).toHaveLength(0);
    });

    it('shows the device details in a modal and deletes the mapping', async () => {
      (fetchUserDeviceMapping as jest.Mock).mockResolvedValue({ data: { entity: device } });
      (deleteUserDeviceMapping as jest.Mock).mockResolvedValue({ data: {} });
      await openDeviceModal();

      expect(await screen.findByTestId('delete-device-mapping')).toBeInTheDocument();
      expect(screen.getByText('Mobile Device')).toBeInTheDocument();
      expect(screen.getByTestId('device-Device Name')).toHaveTextContent('Galaxy Tab');
      expect(screen.getByTestId('device-Model')).toHaveTextContent('SM-T225');
      expect(screen.getByTestId('device-Type')).toHaveTextContent('Tablet');
      expect(screen.getByTestId('device-Device ID')).toHaveTextContent('abc-123');
      expect(screen.getByText(APPCONSTANTS.DEVICE_MAPPING_DELETE_NOTE)).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('delete-device-mapping'));

      await waitFor(() => expect(deleteUserDeviceMapping).toHaveBeenCalledWith(7));
      await waitFor(() =>
        expect(toastCenter.success).toHaveBeenCalledWith(
          APPCONSTANTS.SUCCESS,
          APPCONSTANTS.DEVICE_MAPPING_DELETE_SUCCESS
        )
      );
      expect(screen.queryByTestId('delete-device-mapping')).not.toBeInTheDocument();
    });

    it('keeps the modal open and shows an error toast when the delete fails', async () => {
      (fetchUserDeviceMapping as jest.Mock).mockResolvedValue({ data: { entity: device } });
      (deleteUserDeviceMapping as jest.Mock).mockRejectedValue(new Error('failed'));
      await openDeviceModal();

      fireEvent.click(await screen.findByTestId('delete-device-mapping'));

      await waitFor(() =>
        expect(getErrorToastArgs).toHaveBeenCalledWith(
          expect.any(Error),
          APPCONSTANTS.OOPS,
          APPCONSTANTS.DEVICE_MAPPING_DELETE_FAIL
        )
      );
      expect(toastCenter.error).toHaveBeenCalled();
      expect(screen.getByTestId('delete-device-mapping')).toBeInTheDocument();
    });

    it('shows a toast instead of the modal when the user has no device', async () => {
      (fetchUserDeviceMapping as jest.Mock).mockRejectedValue(
        new ApiError({ name: '404', message: 'User not found.' }, 404)
      );
      await openDeviceModal();

      await waitFor(() =>
        expect(toastCenter.error).toHaveBeenCalledWith(APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_DETAILS_NOT_FOUND)
      );
      expect(screen.queryByTestId('delete-device-mapping')).not.toBeInTheDocument();
    });

    it('shows a toast when the response has no device details', async () => {
      (fetchUserDeviceMapping as jest.Mock).mockResolvedValue({ data: {} });
      await openDeviceModal();

      await waitFor(() =>
        expect(toastCenter.error).toHaveBeenCalledWith(APPCONSTANTS.OOPS, APPCONSTANTS.DEVICE_DETAILS_NOT_FOUND)
      );
      expect(screen.queryByTestId('delete-device-mapping')).not.toBeInTheDocument();
    });

    it('shows the fetch failure toast for other errors', async () => {
      (fetchUserDeviceMapping as jest.Mock).mockRejectedValue(new Error('boom'));
      await openDeviceModal();

      await waitFor(() =>
        expect(getErrorToastArgs).toHaveBeenCalledWith(
          expect.any(Error),
          APPCONSTANTS.OOPS,
          APPCONSTANTS.DEVICE_DETAILS_FETCH_FAIL
        )
      );
      expect(screen.queryByTestId('delete-device-mapping')).not.toBeInTheDocument();
    });
  });

  describe('Action Formatters', () => {
    it("should hide edit, delete, and custom icons for the user's own row", () => {
      renderComponent(store);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const result = mockCustomTable.actionFormatter.hideEditIcon({ username: 'test@example.com' });
      expect(result).toBe(true);
    });

    it('should show edit, delete, and custom icons for other users', () => {
      renderComponent(store);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const rowData = { username: 'anotheruser@example.com', active: true };
      const result = mockCustomTable.actionFormatter.hideEditIcon(rowData);
      expect(result).toBe(false);
    });

    it("should hide active toggle for the user's own row", () => {
      renderComponent(store);
      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const result = mockCustomTable.actionFormatter.hideActiveToggle({ username: 'test@example.com' });
      expect(result).toBe(true);
    });
  });

  describe('Modal Functionality', () => {
    it('should handle modal cancellation correctly', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          peerSupervisorList: { list: [] },
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const addButton = screen.getByText('Add User');
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(mockModalFormCalls[0]).toBeDefined();
      });

      const modalFormCancel: any = mockModalFormCalls[0];
      modalFormCancel.handleCancel();
      expect(modalFormCancel.handleCancel).toBeDefined();
    });
  });

  describe('Search Functionality', () => {
    it('should handle search input', () => {
      renderComponent(store);
      const searchInput = screen.getByTestId('search-input');
      expect(searchInput).toBeInTheDocument();

      fireEvent.change(searchInput, { target: { value: 'test search' } });
      expect(mockHandleSearch).toHaveBeenCalled();
    });
  });

  describe('List Fetching', () => {
    it('should dispatch fetchHFUserListRequest with failureCb in payload on mount', () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          user: { country: { id: 1, appTypes: [] }, email: 'test@example.com', role: 'SUPER_ADMIN', appTypes: [] }
        }
      });
      renderComponent(localStore);
      const actions = localStore.getActions();
      const fetchUserListAction = actions.find(
        (action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST
      );
      expect(fetchUserListAction).toBeDefined();
      expect(fetchUserListAction).toHaveProperty('failureCb');
      expect(typeof fetchUserListAction.failureCb).toBe('function');
    });

    const getListRequestForRole = (role: string) => {
      const localStore = mockStore({
        ...initialState,
        user: { ...initialState.user, user: { ...initialState.user.user, role } }
      });
      renderComponent(localStore);
      return localStore.getActions().find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST);
    };

    // Geo-scoped roles: without the flag the backend drops inactive users, so a user they deactivate vanishes.
    it.each([
      APPCONSTANTS.ROLES.AREA_MANAGER,
      APPCONSTANTS.ROLES.DIVISIONAL_MANAGER,
      APPCONSTANTS.ROLES.HO,
      APPCONSTANTS.ROLES.MULTI_DISTRICT_ADMIN
    ])('asks for inactive users too for %s', (role: string) => {
      expect(getListRequestForRole(role).includesDisabled).toBe(true);
    });

    // Unscoped roles already get inactive users; on the community path the flag would narrow their list instead.
    it.each([
      APPCONSTANTS.ROLES.SUPER_ADMIN,
      APPCONSTANTS.ROLES.SUPER_USER,
      APPCONSTANTS.ROLES.REGION_ADMIN,
      APPCONSTANTS.ROLES.HEALTH_FACILITY_ADMIN
    ])('does not send includesDisabled for %s', (role: string) => {
      expect(getListRequestForRole(role).includesDisabled).toBeUndefined();
    });

    it('should call fetch user list on mount', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const actions = localStore.getActions();
      const mockFetchListType = actions.find((action: any) => action.type === FETCH_HEALTH_FACILITY_USER_LIST_REQUEST);

      if (mockFetchListType) {
        const failureCbSpy = jest.spyOn(mockFetchListType, 'failureCb');
        mockFetchListType.failureCb({ message: 'error' });
        await waitFor(() => {
          expect(failureCbSpy).toHaveBeenCalled();
        });
      }
    });

    it('should call fetch health facility list on mount', async () => {
      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: mockIGroupRoles,
          chwList: []
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const actions = localStore.getActions();
      const mockFetchHFList = actions.find((action: any) => action.type === FETCH_HEALTH_FACILITY_LIST_REQUEST);

      if (mockFetchHFList) {
        const failureCbSpy = jest.spyOn(mockFetchHFList, 'failureCb');
        mockFetchHFList.failureCb({ message: 'error' });
        await waitFor(() => {
          expect(failureCbSpy).toHaveBeenCalled();
        });
      }
    });
  });

  describe('User Roles Fetch', () => {
    it('should handle user roles fetch failure', async () => {
      const errorToastSpy = jest.spyOn(toastCenter, 'error');

      const localStore = mockStore({
        user: {
          user: { country: { id: 1, appTypes: [] }, email: 'test@gmail.com', role: 'SUPER_ADMIN', appTypes: [] },
          countryList: [],
          userRoles: {}
        },
        healthFacility: {
          healthFacilityUserList: [mockIHFUserGet],
          healthFacilityList: [],
          hfTotal: 0,
          hfUserDetailLoading: false,
          hfUsersLoading: false,
          loading: false,
          peerSupervisorLoading: false
        },
        common: { labelName: null }
      });

      renderComponent(localStore);

      const actions = localStore.getActions();
      const fetchUserRolesAction = actions.find((action: any) => action.type === FETCH_USER_ROLES_REQUEST);

      if (fetchUserRolesAction) {
        fetchUserRolesAction.failureCb(new Error('Failed to fetch user roles'));

        await waitFor(() => {
          expect(errorToastSpy).toHaveBeenCalledWith(APPCONSTANTS.OOPS, APPCONSTANTS.USER_ROLES_FETCH_ERROR);
        });
      }
    });
  });

  describe('CHW Reassignment', () => {
    it('should handle CHW reassignment submit', () => {
      const localStore = mockStore({
        ...initialState,
        user: {
          ...initialState.user,
          chwList: [{ id: 1, name: 'CHW1' }]
        },
        healthFacility: {
          ...initialState.healthFacility,
          peerSupervisorList: { list: [{ id: 1, name: 'Supervisor1' }] }
        }
      });
      renderComponent(localStore);

      // Find the CHW list modal
      const chwListModal = mockModalFormCalls.find((modal: any) => modal.title === 'CHW List');

      if (chwListModal) {
        const formData = {
          'peersupervisor-1': { id: 1, name: 'Supervisor1' }
        };
        chwListModal.handleFormSubmit(formData);

        const actions = localStore.getActions();
        const mockReassign = actions.find((action: any) => action.type === REASSIGN_CHW_REQUEST);

        if (mockReassign) {
          mockReassign.successCb();
          mockReassign.failureCb((error: Error) => {
            expect(toastCenter.error).toHaveBeenCalled();
          });
          const successCbSpy: any = jest.spyOn(mockReassign, 'successCb');
          const failureCbSpy: any = jest.spyOn(mockReassign, 'failureCb');
          successCbSpy();
          failureCbSpy();
          expect(failureCbSpy).toHaveBeenCalled();
          expect(successCbSpy).toHaveBeenCalled();
        }
      }
    });
  });

  describe('Cleanup on unmount', () => {
    it('should dispatch clearSupervisorList and clearVillageHFList on unmount', () => {
      const localStore = mockStore(initialState);
      const { unmount } = renderComponent(localStore);
      unmount();
      const actions = localStore.getActions();
      const types = actions.map((a: any) => a.type);
      expect(types).toContain(CLEAR_PEER_SUPERVISOR_LIST);
      expect(types).toContain(CLEAR_VILLAGES_LIST_FROM_HF);
    });

    it('should dispatch clearHFList on unmount', () => {
      const localStore = mockStore(initialState);
      const { unmount } = renderComponent(localStore);
      unmount();
      const actions = localStore.getActions();
      const types = actions.map((a: any) => a.type);
      expect(types).toContain(CLEAR_HEALTH_FACILITY_LIST);
    });
  });

  describe('Confirmation Modal', () => {
    it('should handle confirmation modal cancel', () => {
      const localStore = mockStore({
        ...initialState,
        user: { ...initialState.user, chwList: [] }
      });
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const userData = { ...mockIHFUserGet, active: false };
      mockCustomTable.onActivateClick(userData);

      const cancelButton = screen.queryByTestId('confirmation-cancel');
      if (cancelButton) {
        fireEvent.click(cancelButton);
        expect(screen.queryByTestId('mock-confirmationModal-true')).not.toBeInTheDocument();
      }
    });

    it('should handle confirmation modal submit', () => {
      const localStore = mockStore({
        ...initialState,
        user: { ...initialState.user, chwList: [] }
      });
      renderComponent(localStore);

      const mockCustomTable: any = mockChildTableComponent.mock.calls[0][0];
      const userData = { ...mockIHFUserGet, active: false };
      mockCustomTable.onActivateClick(userData);

      const submitButton = screen.queryByTestId('confirmation-submit');
      if (submitButton) {
        fireEvent.click(submitButton);
        const actions = localStore.getActions();
        const mockUpdateStatus = actions.find((action: any) => action.type === UPDATE_USER_STATUS_REQUEST);
        expect(mockUpdateStatus).toBeDefined();
      }
    });
  });

  describe('Shastiya Kormi unmap confirmation', () => {
    const poFormValues = (unmapped: any[]) => ({
      users: [
        {
          firstName: 'Jane',
          lastName: 'PO',
          username: 'janepo',
          roles: [{ groupName: 'SPICE' }],
          unmappedShasthyaKormis: unmapped
        }
      ]
    });

    const openUserModal = async (localStore: any) => {
      renderComponent(localStore);
      fireEvent.click(screen.getByText('Add User'));
      await waitFor(() => expect(mockModalFormCalls[0]).toBeDefined());
      return mockModalFormCalls[0] as any;
    };

    it('submits straight through when no Shastiya Kormi is being unmapped', async () => {
      const localStore = mockStore(store.getState());
      const modalForm = await openUserModal(localStore);

      modalForm.handleFormSubmit(poFormValues([]));

      expect(
        localStore.getActions().some((a: any) => a.type === CREATE_HEALTH_FACILITY_USER_REQUEST)
      ).toBe(true);
    });

    it('holds the save and names the Shastiya Kormis a union change will unmap', async () => {
      const localStore = mockStore(store.getState());
      const modalForm = await openUserModal(localStore);

      modalForm.handleFormSubmit(poFormValues([{ id: 7, name: 'SK Seven' }]));

      // Nothing is saved yet: the unmap is irreversible from the UI, so it is confirmed first.
      expect(
        localStore.getActions().some((a: any) => a.type === CREATE_HEALTH_FACILITY_USER_REQUEST)
      ).toBe(false);
      await waitFor(() =>
        expect(screen.getByTestId('confirmation-message-Unassign Shastiya Kormis')).toHaveTextContent(
          'SK Seven'
        )
      );
    });

    it('saves once the unmap is confirmed', async () => {
      const localStore = mockStore(store.getState());
      const modalForm = await openUserModal(localStore);

      modalForm.handleFormSubmit(poFormValues([{ id: 7, name: 'SK Seven' }]));
      await waitFor(() =>
        expect(screen.getByTestId('confirmation-message-Unassign Shastiya Kormis')).toBeInTheDocument()
      );
      fireEvent.click(screen.getAllByTestId('confirmation-submit')[0]);

      await waitFor(() =>
        expect(
          localStore.getActions().some((a: any) => a.type === CREATE_HEALTH_FACILITY_USER_REQUEST)
        ).toBe(true)
      );
    });

    it('cancelling leaves the form untouched and saves nothing', async () => {
      const localStore = mockStore(store.getState());
      const modalForm = await openUserModal(localStore);

      modalForm.handleFormSubmit(poFormValues([{ id: 7, name: 'SK Seven' }]));
      await waitFor(() =>
        expect(screen.getByTestId('confirmation-message-Unassign Shastiya Kormis')).toBeInTheDocument()
      );
      fireEvent.click(screen.getAllByTestId('confirmation-cancel')[0]);

      expect(
        localStore.getActions().some((a: any) => a.type === CREATE_HEALTH_FACILITY_USER_REQUEST)
      ).toBe(false);
    });
  });


});
