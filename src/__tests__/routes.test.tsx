import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import {
  AM_DM_HO,
  AppRoutes,
  AREA_MANAGER,
  DIVISIONAL_MANAGER,
  HO,
  SU_SA_DM_HO,
  SU_SA_RA_DA_CDA_HFA_AM_DM_HO
} from '../routes';
import APPCONSTANTS from '../constants/appConstants';
import { PROTECTED_ROUTES, PUBLIC_ROUTES } from '../constants/route';
import { goToUrl } from '../utils/routeUtil';

// Mocking the utility functions
jest.mock('../utils/routeUtil', () => ({
  goToUrl: jest.fn()
}));

jest.mock('../assets/images/admin.svg', () => ({
  ReactComponent: () => <div>AdminPortalLogo</div>
}));

jest.mock('../assets/images/reports.svg', () => ({
  ReactComponent: () => <div>ReportingPortalLogo</div>
}));

jest.mock('../assets/images/insights.svg', () => ({
  ReactComponent: () => <div>InsightsLogo</div>
}));

jest.mock('../components/loader/Loader', () => () => <div data-testid='loader'>Loader</div>);

const mockStore = configureStore();

const initialState = {
  user: {
    isLoggedIn: false,
    loggingIn: false,
    loggingOut: false,
    loading: false,
    initializing: false,
    role: APPCONSTANTS.ROLES.SUPER_ADMIN,
    user: {
      firstName: 'Super',
      lastName: 'Admin',
      email: 'test@example.com',
      userId: '123'
    }
  }
};

jest.mock('../containers/authentication/Login', () => ({
  __esModule: true,
  default: () => <div>Login</div>
}));

jest.mock('../containers/landingPage/LandingPage', () => ({
  __esModule: true,
  default: () => <div>Admin</div>
}));

jest.mock('../components/appLayout/AppLayout', () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div data-testid='app-layout'>{children}</div>
}));

jest.mock('../containers/healthFacility/HealthFacilitySummary', () => ({
  __esModule: true,
  default: () => <div>HealthFacilitySummary</div>
}));

jest.mock('../containers/failedSync/FailedSync', () => ({
  __esModule: true,
  default: () => <div>FailedSync</div>
}));

jest.mock('../containers/syncHealth/SyncHealth', () => ({
  __esModule: true,
  default: () => <div>SyncHealth</div>
}));

jest.mock('../containers/deviceWhitelist/DeviceWhitelist', () => ({
  __esModule: true,
  default: () => <div>DeviceWhitelist</div>
}));

jest.mock('../containers/medication/AddMedication', () => ({
  __esModule: true,
  default: () => <div>AddMedication</div>
}));

jest.mock('../containers/labtest/LabTestCustomizationLayout', () => ({
  __esModule: true,
  default: () => <div>LabTestCustomization</div>
}));

jest.mock('../containers/createHealthFacility/CreateHealthFacility', () => ({
  __esModule: true,
  default: () => <div>CreateHealthFacility</div>
}));

const healthFacilitySummaryPath = PROTECTED_ROUTES.healthFacilitySummary
  .replace(':healthFacilityId', '1')
  .replace(':tenantId', '101');

const renderLoggedInRoute = (role: string, path: string) => {
  const localStore = mockStore({
    user: {
      ...initialState.user,
      isLoggedIn: true,
      user: {
        ...initialState.user.user,
        role,
        suiteAccess: [APPCONSTANTS.SUITE_ACCESS.ADMIN]
      }
    }
  });

  return render(
    <Provider store={localStore}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>
  );
};

describe('AppRoutes', () => {
  const store = mockStore(initialState);
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render public routes when not logged in', async () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[PUBLIC_ROUTES.login]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Admin')).not.toBeInTheDocument(); // Ensure protected routes are not rendered
  });

  it('should render protected routes when logged in', async () => {
    const localStore = mockStore({
      user: {
        ...initialState.user,
        isLoggedIn: true,
        user: {
          ...initialState.user.user,
          suiteAccess: [APPCONSTANTS.SUITE_ACCESS.ADMIN, APPCONSTANTS.SUITE_ACCESS.CFR]
        }
      }
    });

    render(
      <Provider store={localStore}>
        <MemoryRouter initialEntries={[PROTECTED_ROUTES.landingPage]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    // Ensure LandingPage component is rendered
    await waitFor(() => {
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.queryByText('Login')).not.toBeInTheDocument();
    });
  });

  it('should redirect to the login page when not logged in and navigating to a protected route', async () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[PROTECTED_ROUTES.landingPage]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText('Login')).toBeInTheDocument();
  });

  it('should render loader when initializing', () => {
    const localStore = mockStore({
      user: {
        ...initialState.user,
        isLoggedIn: false,
        loggingIn: true
      }
    });
    const { getByTestId } = render(
      <Provider store={localStore}>
        <MemoryRouter initialEntries={[PROTECTED_ROUTES.landingPage]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );
    expect(getByTestId('loader')).toBeInTheDocument();
  });

  it('should redirect to the next URL when logged in and next parameter is present', async () => {
    const nextUrl = '/dashboard';

    // Mock URLSearchParams to return the next parameter when get('next') is called
    const originalURLSearchParams = global.URLSearchParams;
    global.URLSearchParams = jest.fn().mockImplementation(() => {
      return {
        get: jest.fn((key) => {
          if (key === 'next') {
            return nextUrl;
          }
          return null;
        })
      } as any;
    });

    const localStore = mockStore({
      user: {
        ...initialState.user,
        isLoggedIn: true,
        loggingIn: false,
        loggingOut: false,
        loading: false,
        initializing: false
      }
    });

    render(
      <Provider store={localStore}>
        <MemoryRouter initialEntries={[`${PUBLIC_ROUTES.login}?next=${nextUrl}`]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(goToUrl).toHaveBeenCalledWith(nextUrl);
    });

    expect(screen.getByTestId('loader')).toBeInTheDocument();

    // Restore original URLSearchParams
    global.URLSearchParams = originalURLSearchParams;
  });

  it.each([
    ['area manager', AREA_MANAGER],
    ['divisional manager', DIVISIONAL_MANAGER],
    ['head office', HO]
  ])('renders health facility summary for %s role', async (_label, role) => {
    renderLoggedInRoute(role, healthFacilitySummaryPath);

    expect(await screen.findByText('HealthFacilitySummary')).toBeInTheDocument();
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });
});

describe('health facility summary route authorisation', () => {
  it('includes area, divisional, and head office managers in authorised roles', () => {
    expect(SU_SA_RA_DA_CDA_HFA_AM_DM_HO).toEqual(expect.arrayContaining(AM_DM_HO));
    expect(SU_SA_RA_DA_CDA_HFA_AM_DM_HO).toContain(AREA_MANAGER);
    expect(SU_SA_RA_DA_CDA_HFA_AM_DM_HO).toContain(DIVISIONAL_MANAGER);
    expect(SU_SA_RA_DA_CDA_HFA_AM_DM_HO).toContain(HO);
  });
});

describe('create health facility by region route authorisation (UHIS-3577)', () => {
  const createHealthFacilityByRegionPath = PROTECTED_ROUTES.createHealthFacilityByRegion
    .replace(':regionId', '1')
    .replace(':tenantId', '101');

  it('excludes the area manager from authorised roles while keeping divisional manager and head office', () => {
    expect(SU_SA_DM_HO).not.toContain(AREA_MANAGER);
    expect(SU_SA_DM_HO).toContain(DIVISIONAL_MANAGER);
    expect(SU_SA_DM_HO).toContain(HO);
  });

  it('redirects an area manager navigating directly to the create route to the landing page', async () => {
    renderLoggedInRoute(AREA_MANAGER, createHealthFacilityByRegionPath);

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText('CreateHealthFacility')).not.toBeInTheDocument();
  });

  it.each([
    ['divisional manager', DIVISIONAL_MANAGER],
    ['head office', HO]
  ])('renders the create route for %s', async (_label, role) => {
    renderLoggedInRoute(role, createHealthFacilityByRegionPath);

    expect(await screen.findByText('CreateHealthFacility')).toBeInTheDocument();
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });
});

describe('device whitelist route feature flag', () => {
  // The flag is read while rendering, so it can be changed per test (UHIS-3443). scripts/test.js
  // loads .env into process.env, so it is set explicitly rather than inherited from an untracked
  // .env that differs between developers and CI.
  const originalDeviceBindingFlag = process.env.REACT_APP_DEVICE_BINDING_ENABLED;
  const deviceWhitelistPath = PROTECTED_ROUTES.deviceWhitelist.replace(':regionId', '1').replace(':tenantId', '101');

  const renderDeviceWhitelistRoute = (flagValue?: string) => {
    if (flagValue === undefined) {
      delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
    } else {
      process.env.REACT_APP_DEVICE_BINDING_ENABLED = flagValue;
    }

    return renderLoggedInRoute(APPCONSTANTS.ROLES.SUPER_ADMIN, deviceWhitelistPath);
  };

  afterAll(() => {
    if (originalDeviceBindingFlag === undefined) {
      delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
    } else {
      process.env.REACT_APP_DEVICE_BINDING_ENABLED = originalDeviceBindingFlag;
    }
  });

  it('renders the device whitelist screen for super admin when the flag is true', async () => {
    renderDeviceWhitelistRoute('true');

    expect(await screen.findByText('DeviceWhitelist')).toBeInTheDocument();
  });

  it.each([
    ['unset', undefined],
    ['false', 'false']
  ])('redirects to the landing page when the flag is %s', async (_label, flagValue) => {
    renderDeviceWhitelistRoute(flagValue);

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText('DeviceWhitelist')).not.toBeInTheDocument();
  });
});

describe('failed sync route authorisation (UHIS-3981)', () => {
  const failedSyncPath = PROTECTED_ROUTES.failedSync.replace(':regionId', '1').replace(':tenantId', '2');
  const syncHealthPath = PROTECTED_ROUTES.syncHealth
    .replace(':regionId', '1')
    .replace(':tenantId', '2')
    .replace(':userId', '5');

  it('renders the failed sync screen for super user', async () => {
    renderLoggedInRoute(APPCONSTANTS.ROLES.SUPER_USER, failedSyncPath);

    expect(await screen.findByText('FailedSync')).toBeInTheDocument();
  });

  it.each([APPCONSTANTS.ROLES.SUPER_ADMIN, APPCONSTANTS.ROLES.REGION_ADMIN])(
    'redirects %s to the landing page instead of the failed sync screen',
    async (role) => {
      renderLoggedInRoute(role, failedSyncPath);

      expect(await screen.findByText('Admin')).toBeInTheDocument();
      expect(screen.queryByText('FailedSync')).not.toBeInTheDocument();
    }
  );

  it.each([APPCONSTANTS.ROLES.SUPER_USER, APPCONSTANTS.ROLES.SUPER_ADMIN])(
    'keeps the sync health screen available to %s',
    async (role) => {
      renderLoggedInRoute(role, syncHealthPath);

      expect(await screen.findByText('SyncHealth')).toBeInTheDocument();
    }
  );

  it('keeps the sync health screen closed to roles outside super user and super admin', async () => {
    renderLoggedInRoute(APPCONSTANTS.ROLES.REGION_ADMIN, syncHealthPath);

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText('SyncHealth')).not.toBeInTheDocument();
  });
});

describe('AppRoutes permission keys (UHIS-3797)', () => {
  const MULTI_DISTRICT_ADMIN = APPCONSTANTS.ROLES.MULTI_DISTRICT_ADMIN;
  const DSO_KEYS = [
    'REGION_VIEW',
    'REGION_DOWNLOAD',
    'REGION_UPLOAD',
    'BRANCH_VIEW',
    'BRANCH_EDIT',
    'HEALTH_FACILITY_VIEW',
    'HEALTH_FACILITY_EDIT',
    'USER_VIEW',
    'USER_EDIT',
    'MEDICATION_VIEW',
    'LAB_TEST_VIEW'
  ];
  const originalDeviceBindingFlag = process.env.REACT_APP_DEVICE_BINDING_ENABLED;
  const regionPath = (path: string) => path.replace(':regionId', '1').replace(':tenantId', '101');

  const renderWithKeys = (role: string, permissions: string[], path: string) =>
    render(
      <Provider
        store={mockStore({
          user: {
            ...initialState.user,
            isLoggedIn: true,
            user: {
              ...initialState.user.user,
              role,
              permissions,
              suiteAccess: [APPCONSTANTS.SUITE_ACCESS.ADMIN]
            }
          }
        })}
      >
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>
    );

  beforeAll(() => {
    // Device whitelist must be switched on, so its absence below is due to the key rule, not the flag.
    process.env.REACT_APP_DEVICE_BINDING_ENABLED = 'true';
  });

  afterAll(() => {
    if (originalDeviceBindingFlag === undefined) {
      delete process.env.REACT_APP_DEVICE_BINDING_ENABLED;
    } else {
      process.env.REACT_APP_DEVICE_BINDING_ENABLED = originalDeviceBindingFlag;
    }
  });

  it('opens a keyed screen for a role that is in no authorisedRoles list', async () => {
    renderWithKeys(MULTI_DISTRICT_ADMIN, DSO_KEYS, healthFacilitySummaryPath);

    expect(await screen.findByText('HealthFacilitySummary')).toBeInTheDocument();
  });

  it('opens the create health facility screen with HEALTH_FACILITY_EDIT', async () => {
    renderWithKeys(MULTI_DISTRICT_ADMIN, DSO_KEYS, regionPath(PROTECTED_ROUTES.createHealthFacilityByRegion));

    expect(await screen.findByText('CreateHealthFacility')).toBeInTheDocument();
  });

  it('redirects to the landing page when the screen key is missing', async () => {
    const withoutEdit = DSO_KEYS.filter((key) => key !== 'HEALTH_FACILITY_EDIT');
    renderWithKeys(MULTI_DISTRICT_ADMIN, withoutEdit, regionPath(PROTECTED_ROUTES.createHealthFacilityByRegion));

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText('CreateHealthFacility')).not.toBeInTheDocument();
  });

  it.each([
    ['Failed Sync', regionPath(PROTECTED_ROUTES.failedSync), 'FailedSync'],
    ['Sync Health', regionPath(PROTECTED_ROUTES.syncHealth).replace(':userId', '5'), 'SyncHealth'],
    ['Device Whitelisting', regionPath(PROTECTED_ROUTES.deviceWhitelist), 'DeviceWhitelist'],
    ['Create Medication', regionPath(PROTECTED_ROUTES.createMedication), 'AddMedication'],
    [
      'Customize Lab Test',
      regionPath(PROTECTED_ROUTES.customizeLabTest)
        .replace(':labTestName', 'cbc')
        .replace(':identifier', 'x')
        .replace(':testId', '9'),
      'LabTestCustomization'
    ]
  ])('keeps %s unreachable for a key holder, even by URL', async (_label, path, screenText) => {
    renderWithKeys(MULTI_DISTRICT_ADMIN, DSO_KEYS, path);

    expect(await screen.findByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText(screenText)).not.toBeInTheDocument();
  });

  it('keeps role-based access for a user without keys', async () => {
    // Super User, not Super Admin: UHIS-3981 narrowed Failed Sync to FAILED_SYNC_ROLES.
    renderWithKeys(APPCONSTANTS.ROLES.SUPER_USER, [], regionPath(PROTECTED_ROUTES.failedSync));

    expect(await screen.findByText('FailedSync')).toBeInTheDocument();
  });
});
