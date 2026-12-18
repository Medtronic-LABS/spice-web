/**
 * Web permission keys (UHIS-3797). The user profile call returns the logged-in user's keys, read from the
 * role_ui_permission table, and screens and routes check them instead of role names.
 *
 * Keys only decide what the web app shows. The server still checks every API call, so a key never grants
 * data access on its own. Today only MULTI_DISTRICT_ADMIN has keys; every other role has none and keeps its
 * role-based checks (see usePermissions).
 */
export const PERMISSION_KEYS = {
  REGION_VIEW: 'REGION_VIEW',
  REGION_DOWNLOAD: 'REGION_DOWNLOAD',
  REGION_UPLOAD: 'REGION_UPLOAD',
  BRANCH_VIEW: 'BRANCH_VIEW',
  BRANCH_EDIT: 'BRANCH_EDIT',
  HEALTH_FACILITY_VIEW: 'HEALTH_FACILITY_VIEW',
  HEALTH_FACILITY_EDIT: 'HEALTH_FACILITY_EDIT',
  USER_VIEW: 'USER_VIEW',
  USER_EDIT: 'USER_EDIT',
  MEDICATION_VIEW: 'MEDICATION_VIEW',
  LAB_TEST_VIEW: 'LAB_TEST_VIEW'
} as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[keyof typeof PERMISSION_KEYS];
