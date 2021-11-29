import APPCONSTANTS from './appConstants';

export const PUBLIC_ROUTES = {
  login: '/',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password/:token'
};

export const PROTECTED_ROUTES = {
  regionDashboard: '/region',
  accountDashboard: '/account',
  ouDashboard: '/ou',
  site: '/site',
  createRegion: '/region/create',
  createAccountByRegion: '/region/:regionId/:tenantId/account/create',
  createAccount: '/account/create',
  createSuperAdmin: '/super-admin/create',
  createOuByRegion: '/region/:regionId/:tenantId/ou/create',
  createOuByAccount: '/account/:accountId/:tenantId/ou/create',

  accountByRegion: '/region/:regionId/:tenantId/account',

  accountAdminByRegion: '/region/:regionId/:tenantId/account-admin',

  ouByRegion: '/region/:regionId/:tenantId/ou',
  ouByAccount: '/account/:accountId/:tenantId/ou',

  ouAdminByRegion: '/region/:regionId/:tenantId/ouAdmin',
  ouAdminByAccount: '/account/:accountId/:tenantId/ou-admin',

  siteByRegion: '/region/:regionId/:tenantId/site',
  siteByAccount: '/account/:accountId/:tenantId/site',
  siteByOu: '/ou/:ouId/:tenantId/site',
  createSiteByRegion: '/region/:regionId/:tenantId/site/create',
  createSiteByOU: '/ou/:ouId/:tenantId/site/create',
  createSiteByAccount: '/account/:accountId/:tenantId/site/create',

  groupByRegion: '/region/:regionId/:tenantId/group',
  groupByAccount: '/account/:accountId/:tenantId/group',
  groupByOu: '/ou/:ouId/:tenantId/group',
  groupBySite: '/site/:siteId/:tenantId/group',

  userByRegion: '/region/:regionId/:tenantId/user',
  userByAccount: '/account/:accountId/:tenantId/user',
  userByOu: '/ou/:ouId/:tenantId/user',
  userBySite: '/site/:siteId/:tenantId/user',

  regionSummary: '/region/:regionId/:tenantId',
  accountSummary: '/account/:accountId/:tenantId',
  ouSummary: '/ou/:ouId/:tenantId',
  siteSummary: '/site/:siteId/:tenantId',

  workflowByRegion: '/region/:regionId/:tenantId/workflow',
  workflowByAccount: '/accout/:accountId/:tenantId/workflow',

  medicationByRegion: '/region/:regionId/:tenantId/medication',
  createMedication: '/region/:regionId/:tenantId/medication/create',

  labTestByRegion: '/region/:regionId/:tenantId/lab-test',
  addLabTest: '/region/:regionId/:tenantId/lab-test/create',

  superAdmin: '/super-admin'
};

export const HOME_PAGE_BY_ROLE = {
  [APPCONSTANTS.ROLES.SUPER_USER.role]: PROTECTED_ROUTES.regionDashboard,
  [APPCONSTANTS.ROLES.SUPER_ADMIN.role]: PROTECTED_ROUTES.regionDashboard,
  [APPCONSTANTS.ROLES.REGION_ADMIN.role]: PROTECTED_ROUTES.accountDashboard,
  [APPCONSTANTS.ROLES.ACCOUNT_ADMIN.role]: PROTECTED_ROUTES.ouDashboard,
  [APPCONSTANTS.ROLES.OPERATING_UNIT_ADMIN.role]: PROTECTED_ROUTES.site
};
