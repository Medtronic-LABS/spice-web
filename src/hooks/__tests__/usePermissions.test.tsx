import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

import { PERMISSION_KEYS } from '../../constants/permissionKeys';
import { getHomePageForUser, PROTECTED_ROUTES } from '../../constants/route';
import APPCONSTANTS from '../../constants/appConstants';
import { isPermitted, usePermissions } from '../usePermissions';

const mockStore = configureStore();

const renderWithPermissions = (permissions?: string[]) =>
  renderHook(() => usePermissions(), {
    wrapper: ({ children }) => (
      <Provider store={mockStore({ user: { user: { role: 'ANY', permissions } } })}>{children}</Provider>
    )
  });

describe('isPermitted (UHIS-3797)', () => {
  it('uses the key alone for a user with keys', () => {
    expect(isPermitted([PERMISSION_KEYS.BRANCH_EDIT], PERMISSION_KEYS.BRANCH_EDIT, false)).toBe(true);
    expect(isPermitted([PERMISSION_KEYS.BRANCH_VIEW], PERMISSION_KEYS.BRANCH_EDIT, true)).toBe(false);
  });

  it('keeps the legacy result for a user without keys', () => {
    expect(isPermitted([], PERMISSION_KEYS.BRANCH_EDIT, true)).toBe(true);
    expect(isPermitted(undefined, PERMISSION_KEYS.BRANCH_EDIT, false)).toBe(false);
  });
});

describe('usePermissions (UHIS-3797)', () => {
  it('reads the keys from the logged-in user', () => {
    const { result } = renderWithPermissions([PERMISSION_KEYS.USER_VIEW]);

    expect(result.current.usesKeys).toBe(true);
    expect(result.current.has(PERMISSION_KEYS.USER_VIEW)).toBe(true);
    expect(result.current.can(PERMISSION_KEYS.USER_EDIT, true)).toBe(false);
  });

  it('treats a user with no keys as role-based', () => {
    const { result } = renderWithPermissions(undefined);

    expect(result.current.usesKeys).toBe(false);
    expect(result.current.has(PERMISSION_KEYS.USER_VIEW)).toBe(false);
    expect(result.current.can(PERMISSION_KEYS.USER_EDIT, true)).toBe(true);
  });
});

describe('getHomePageForUser (UHIS-3797)', () => {
  it('keeps the role home page', () => {
    expect(getHomePageForUser(APPCONSTANTS.ROLES.REGION_ADMIN, [PERMISSION_KEYS.REGION_VIEW])).toBe(
      PROTECTED_ROUTES.districtDashboard
    );
  });

  it('sends a REGION_VIEW holder without a role home page to the region dashboard', () => {
    expect(getHomePageForUser(APPCONSTANTS.ROLES.MULTI_DISTRICT_ADMIN, [PERMISSION_KEYS.REGION_VIEW])).toBe(
      PROTECTED_ROUTES.regionDashboard
    );
  });

  it('falls back to the landing page', () => {
    expect(getHomePageForUser(APPCONSTANTS.ROLES.MULTI_DISTRICT_ADMIN, [])).toBe(PROTECTED_ROUTES.landingPage);
  });
});
