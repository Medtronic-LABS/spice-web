import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import SideMenu from '../SideMenu';
import configureMockStore from 'redux-mock-store';
import { render, waitFor } from '@testing-library/react';
import APPCONSTANTS from '../../../constants/appConstants';
import MOCK_DATA_CONSTANTS from '../../../tests/mockData/commonDataConstants';
import { LegacyRoute as Route } from '../../../tests/routerTestUtils';
import { createMemoryHistory } from 'history';
import { FETCH_SIDEMENU_REQUEST } from '../../../store/common/actionTypes';
import { FAILED_SYNC_ROLES, PROTECTED_ROUTES } from '../../../constants/route';

const { ROLES } = APPCONSTANTS;
const mockStore = configureMockStore();
const { MOCK_SIDEMENU } = MOCK_DATA_CONSTANTS;

jest.mock('../../../components/loader/Loader', () => () => <div data-testid='loader-component' />);

const initialState = {
  user: {
    user: { role: ROLES.SUPER_ADMIN, country: { id: 1 } }
  },
  region: {
    loading: false
  },
  district: {
    loading: false
  },
  chiefdom: {
    loading: false
  },
  healthFacility: {
    loading: false,
    clinicalWorkflowLoading: false
  },
  medication: {
    loading: false
  },
  labtest: {
    loading: false
  },
  program: {
    loading: false
  },
  common: {
    loading: false,
    sideMenu: {
      list: MOCK_SIDEMENU[0]
    }
  }
};

jest.mock('../../../global/sessionStorageServices', () => ({
  getItem: () => '1'
}));

const renderComponent = (store: any, mockPath: string, route: string) => {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[mockPath]}>
        <Route path={route}>
          <SideMenu />
        </Route>
      </MemoryRouter>
    </Provider>
  );
};
const history = createMemoryHistory();

describe('SideMenu', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch sidemenu if sidemenu list not available', () => {
    const localStore = mockStore({
      ...initialState,
      common: {
        ...initialState.common,
        sideMenu: { list: [] }
      }
    });
    const { unmount } = renderComponent(localStore, '/region/2/3', PROTECTED_ROUTES.region);
    const actions = localStore.getActions();
    const fetchSideMenuActionType = actions.find((action) => action.type === FETCH_SIDEMENU_REQUEST);
    expect(fetchSideMenuActionType).toBeTruthy();
    fetchSideMenuActionType.payload.failureCb({ message: 'error' });
    const failureCbSpy = jest.spyOn(fetchSideMenuActionType.payload, 'failureCb');
    waitFor(() => {
      expect(failureCbSpy).toHaveBeenCalled();
    });
    unmount();
  });
  it('should fetch sidemenu if sidemenu list is undefined', () => {
    const localStore = mockStore({
      ...initialState,
      common: {
        ...initialState.common,
        sideMenu: { list: undefined }
      }
    });
    const { unmount } = renderComponent(localStore, '/region/2/3', PROTECTED_ROUTES.region);
    const actions = localStore.getActions();
    const fetchSideMenuActionType = actions.find((action) => action.type === FETCH_SIDEMENU_REQUEST);
    expect(fetchSideMenuActionType).toBeTruthy();
    fetchSideMenuActionType.payload.failureCb({ message: 'error' });
    const failureCbSpy = jest.spyOn(fetchSideMenuActionType.payload, 'failureCb');
    waitFor(() => {
      expect(failureCbSpy).toHaveBeenCalled();
    });
    unmount();
  });
  it('Should render the SideMenu component', () => {
    const store = mockStore(initialState);
    const mockPath = '/region/2/3';
    history.push(mockPath);
    const { getByTestId, unmount } = renderComponent(store, mockPath, PROTECTED_ROUTES.region);
    expect(getByTestId('side-menu-component')).toBeInTheDocument();
    unmount();
  });
  it('should render the Loader component if common loading is true', () => {
    const localStore = mockStore({
      ...initialState,
      common: {
        ...initialState.common,
        loading: true
      }
    });
    const { getByTestId, unmount } = renderComponent(localStore, '/region/2/3', PROTECTED_ROUTES.region);
    expect(getByTestId('loader-component')).toBeInTheDocument();
    unmount();
  });
  it('should not render the Loader component if other store loading is true', () => {
    const localStore = mockStore({
      ...initialState,
      region: {
        loading: true
      }
    });
    const { queryByTestId, unmount } = renderComponent(localStore, '/region/2/3', PROTECTED_ROUTES.region);
    expect(queryByTestId('loader-component')).not.toBeInTheDocument();
    unmount();
  });
  it('should render region details for region admin', () => {
    const localStore = mockStore({
      ...initialState,
      common: {
        ...initialState.common,
        sideMenu: {
          list: {
            BY_REGION_DETAILS: [
              {
                displayName: 'Region',
                route: PROTECTED_ROUTES.region,
                name: 'REGION',
                order: 1
              },
              {
                name: 'REGION_CUSTOMIZATION',
                order: 2,
                route: PROTECTED_ROUTES.customizationByRegion,
                displayName: 'Region Customization'
              }
            ]
          }
        }
      },
      user: {
        user: { role: ROLES.REGION_ADMIN, country: { id: 1 } }
      }
    });
    const { getByTestId, unmount } = renderComponent(localStore, '/region/2/3', PROTECTED_ROUTES.region);
    expect(getByTestId('side-menu-component')).toBeInTheDocument();
    unmount();
  });

  it('should get countryId from sessionStorage if redux country is not available', () => {
    const localStore = mockStore({
      ...initialState,
      user: {
        user: { country: null }
      },
      common: {
        ...initialState.common,
        sideMenu: {
          list: {
            BY_DISTRICT: [
              {
                name: 'DISTRICT_SUMMARY',
                order: 1,
                route: PROTECTED_ROUTES.districtSummary,
                displayName: 'County',
                disabled: true
              }
            ]
          }
        }
      }
    });
    sessionStorage.setItem(APPCONSTANTS.COUNTRY_ID, '1');
    const { unmount, getByTestId } = renderComponent(localStore, '/district/2/3', PROTECTED_ROUTES.districtSummary);
    expect(getByTestId('side-menu-component')).toBeInTheDocument();
    expect(sessionStorage.getItem(APPCONSTANTS.COUNTRY_ID)).toBe('1');
    unmount();
  });

  it('should fetch sidemenu for region admin with sessionStorage value', () => {
    const localStore = mockStore({
      ...initialState,
      user: {
        user: { country: null, role: ROLES.REGION_ADMIN }
      },
      common: {
        ...initialState.common,
        sideMenu: {
          list: {}
        }
      }
    });
    const { unmount } = renderComponent(localStore, '/district/2/3', PROTECTED_ROUTES.districtSummary);
    const actions = localStore.getActions();
    const fetchSideMenuActionType = actions.find((action) => action.type === FETCH_SIDEMENU_REQUEST);
    expect(fetchSideMenuActionType).toBeTruthy();
    fetchSideMenuActionType.payload.failureCb({ message: 'error' });
    const failureCbSpy = jest.spyOn(fetchSideMenuActionType.payload, 'failureCb');
    waitFor(() => {
      expect(failureCbSpy).toHaveBeenCalled();
    });
    unmount();
  });

  it('should get handle menu items without route', () => {
    const localStore = mockStore({
      ...initialState,
      user: {
        user: { country: null }
      },
      common: {
        ...initialState.common,
        sideMenu: {
          list: {
            BY_REGION_DETAILS: [
              {
                name: 'DISTRICT_SUMMARY',
                order: 1,
                displayName: 'County',
                disabled: true
              }
            ]
          }
        }
      }
    });
    sessionStorage.setItem(APPCONSTANTS.COUNTRY_ID, '1');
    const { unmount, getByTestId } = renderComponent(localStore, '/district/2/3', PROTECTED_ROUTES.districtSummary);
    expect(getByTestId('side-menu-component')).toBeInTheDocument();
    expect(sessionStorage.getItem(APPCONSTANTS.COUNTRY_ID)).toBe('1');
    unmount();
  });

  it('should map region scoped users and health facility routes to district routes for region admin in district context', () => {
    const localStore = mockStore({
      ...initialState,
      user: {
        user: { role: ROLES.REGION_ADMIN, country: { id: 1 }, tenantId: '4' }
      },
      common: {
        ...initialState.common,
        sideMenu: {
          list: {
            BY_REGION: [
              {
                name: 'REGION',
                order: 0,
                route: PROTECTED_ROUTES.region,
                displayName: 'Region'
              },
              {
                name: 'HEALTH_FACILITY_BY_REGION',
                order: 1,
                route: PROTECTED_ROUTES.healthFacilityByRegion,
                displayName: 'Health Facility'
              },
              {
                name: 'USERS_BY_REGION',
                order: 2,
                route: PROTECTED_ROUTES.userByRegion,
                displayName: 'Users'
              }
            ]
          }
        }
      }
    });
    const { unmount, getByText } = renderComponent(localStore, '/district/1/4', PROTECTED_ROUTES.districtSummary);
    expect(getByText('Region').closest('a')).toHaveAttribute('href', '/region/1/1');
    expect(getByText('Health Facility').closest('a')).toHaveAttribute('href', '/district/1/4/health-facility');
    expect(getByText('Users').closest('a')).toHaveAttribute('href', '/district/1/4/user');
    unmount();
  });

  describe('device binding feature flag', () => {
    // The WHITELIST_DEVICE entry is seeded in the database and arrives through the side menu API,
    // so the flag filters it out of the response (UHIS-3443). scripts/test.js loads .env into
    // process.env, so the flag is set explicitly rather than inherited from an untracked .env.
    const originalDeviceBindingFlag = process.env.REACT_APP_DEVICE_BINDING_ENABLED;

    const storeWithWhitelistMenu = () =>
      mockStore({
        ...initialState,
        common: {
          ...initialState.common,
          sideMenu: {
            list: {
              BY_REGION: [
                {
                  name: 'REGION',
                  order: 0,
                  route: PROTECTED_ROUTES.region,
                  displayName: 'Region'
                },
                {
                  name: 'WHITELIST_DEVICE',
                  order: 1,
                  route: PROTECTED_ROUTES.deviceWhitelist,
                  displayName: 'Device Whitelist'
                }
              ]
            }
          }
        }
      });

    afterAll(() => {
      if (originalDeviceBindingFlag === undefined) {
        delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
      } else {
        process.env.REACT_APP_DEVICE_BINDING_ENABLED = originalDeviceBindingFlag;
      }
    });

    it.each([
      ['unset', undefined],
      ['false', 'false']
    ])('hides the Device Whitelist menu entry when the flag is %s', (_label, flagValue) => {
      if (flagValue === undefined) {
        delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
      } else {
        process.env.REACT_APP_DEVICE_BINDING_ENABLED = flagValue;
      }

      const { getByText, queryByText, unmount } = renderComponent(
        storeWithWhitelistMenu(),
        '/region/2/3',
        PROTECTED_ROUTES.region
      );
      expect(getByText('Region')).toBeInTheDocument();
      expect(queryByText('Device Whitelist')).not.toBeInTheDocument();
      unmount();
    });

    it('shows the Device Whitelist menu entry when the flag is true', () => {
      process.env.REACT_APP_DEVICE_BINDING_ENABLED = 'true';

      const { getByText, unmount } = renderComponent(storeWithWhitelistMenu(), '/region/2/3', PROTECTED_ROUTES.region);
      expect(getByText('Region')).toBeInTheDocument();
      expect(getByText('Device Whitelist')).toBeInTheDocument();
      unmount();
    });
  });

  describe('failed sync menu entry (UHIS-3981)', () => {
    // FAILED_SYNC is seeded in the menu data for SUPER_USER and SUPER_ADMIN and arrives through the side menu API
    // (public.menu has no per-item flag, and the endpoint ignores the row-level flags). So the menu applies the same
    // FAILED_SYNC_ROLES allow list as the Failed Sync route and the Sync Health links.
    const storeFor = (role?: string) =>
      mockStore({
        ...initialState,
        user: { user: { role, country: { id: 1 } } },
        common: {
          ...initialState.common,
          sideMenu: {
            list: {
              BY_REGION: [
                { name: 'REGION', order: 0, route: PROTECTED_ROUTES.region, displayName: 'Region' },
                { name: 'FAILED_SYNC', order: 1, route: PROTECTED_ROUTES.failedSync, displayName: 'Failed Sync' }
              ]
            }
          }
        }
      });

    const otherRoles = Object.values(ROLES).filter(
      (role) => role !== ROLES.SUPER_ADMIN && !FAILED_SYNC_ROLES.includes(role)
    );

    it('keeps the Failed Sync entry for super user', () => {
      const { getByText, unmount } = renderComponent(
        storeFor(ROLES.SUPER_USER),
        '/region/2/3',
        PROTECTED_ROUTES.region
      );
      expect(getByText('Region')).toBeInTheDocument();
      expect(getByText('Failed Sync')).toBeInTheDocument();
      unmount();
    });

    it('hides the Failed Sync entry for super admin but keeps its other entries', () => {
      const { getByText, queryByText, unmount } = renderComponent(
        storeFor(ROLES.SUPER_ADMIN),
        '/region/2/3',
        PROTECTED_ROUTES.region
      );
      expect(getByText('Region')).toBeInTheDocument();
      expect(queryByText('Failed Sync')).not.toBeInTheDocument();
      unmount();
    });

    it.each(otherRoles)(
      'hides the Failed Sync entry for %s, a role outside the allow list, but keeps its other entries',
      (role) => {
        const { getByText, queryByText, unmount } = renderComponent(
          storeFor(role),
          '/region/2/3',
          PROTECTED_ROUTES.region
        );
        expect(getByText('Region')).toBeInTheDocument();
        expect(queryByText('Failed Sync')).not.toBeInTheDocument();
        unmount();
      }
    );

    it('hides the Failed Sync entry while the role is not known yet', () => {
      const { getByText, queryByText, unmount } = renderComponent(
        storeFor(undefined),
        '/region/2/3',
        PROTECTED_ROUTES.region
      );
      expect(getByText('Region')).toBeInTheDocument();
      expect(queryByText('Failed Sync')).not.toBeInTheDocument();
      unmount();
    });

    it('shows the Failed Sync entry to exactly the roles in FAILED_SYNC_ROLES', () => {
      Object.values(ROLES).forEach((role) => {
        const { queryByText, unmount } = renderComponent(storeFor(role), '/region/2/3', PROTECTED_ROUTES.region);
        expect(Boolean(queryByText('Failed Sync'))).toBe(FAILED_SYNC_ROLES.includes(role));
        unmount();
      });
    });
  });
});
