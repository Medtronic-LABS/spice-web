import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { PermissionKey } from '../constants/permissionKeys';
import { permissionsSelector } from '../store/user/selectors';

/**
 * Pure form of {@link usePermissions}'s check, for code outside components (routes, home page).
 * A user with any key is judged by keys alone; a user with none keeps the legacy (role-based) result,
 * so roles that have not moved to keys behave exactly as before (UHIS-3797).
 *
 * @param permissions the logged-in user's keys
 * @param key the key that grants the action
 * @param legacyAllowed the role-based result used when the user has no keys
 */
export const isPermitted = (
  permissions: readonly string[] | undefined,
  key: PermissionKey,
  legacyAllowed: boolean
): boolean => (permissions?.length ? permissions.includes(key) : legacyAllowed);

/**
 * Permission-key checks for the logged-in user (UHIS-3797).
 *
 * - `has(key)`: the user holds the key.
 * - `can(key, legacyAllowed)`: the decision a screen should use for an action. Users with keys need the key;
 *   users without keys get `legacyAllowed`, the screen's existing role check.
 */
export const usePermissions = () => {
  const permissions = useSelector(permissionsSelector);
  const has = useCallback((key: PermissionKey) => permissions.includes(key), [permissions]);
  const can = useCallback(
    (key: PermissionKey, legacyAllowed: boolean) => isPermitted(permissions, key, legacyAllowed),
    [permissions]
  );
  return useMemo(() => ({ permissions, usesKeys: permissions.length > 0, has, can }), [permissions, has, can]);
};
