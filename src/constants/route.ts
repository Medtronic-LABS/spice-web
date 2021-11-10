import APPCONSTANTS from './appConstants';

export const PUBLIC_ROUTES = {
  login: '/',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password/:token'
};

export const PROTECTED_ROUTES = {
  regionLanding: '/region',
  account: '/account',
  ouLanding: '/ou',
  site: '/site',
  createRegion: '/create-region',
  createAccount: '/create-account',
  createSuperAdmin: '/create-super-admin',

  accountByRegion: '/region/:regionId/account',

  accountAdminByRegion: '/region/:regionId/account-admin',

  ouByRegion: '/region/:regionId/ou',
  ouByAccount: '/account/:accountId/ou',

  ouAdminByRegion: '/region/:regionId/ouAdmin',
  ouAdminByAccount: '/account/:accountId/ou-admin',

  siteByRegion: '/region/:regionId/site',
  siteByAccount: '/account/:accountId/site',
  siteByOu: '/ou/:ouId/site',

  groupByRegion: '/region/:regionId/group',
  groupByAccount: '/account/:accountId/group',
  groupByOu: '/ou/:ouId/group',
  groupBySite: '/site/:siteId/group',

  userByRegion: '/region/:regionId/user',
  userByAccount: '/account/:accountId/user',
  userByOu: '/ou/:ouId/user',
  userBySite: '/site/:siteId/user',

  regionSummary: '/region/:regionId',
  accountSummary: '/account/:accountId',
  ouSummary: '/ou/:ouId',
  siteSummary: '/site/:siteId',

  workflowByRegion: '/region/:regionId/workflow',
  workflowByAccount: '/accout/:accountId/workflow',

  medicationByRegion: '/region/:regionId/medication',
  createMedication: '/region/:regionId/medication/create',

  labTestByRegion: '/region/:regionId/lab-test',

  superAdmin: '/super-admin'
};

export const HOME_PAGE_BY_ROLE = {
  [APPCONSTANTS.ROLES.SUPER_USER.role]: PROTECTED_ROUTES.regionLanding,
  [APPCONSTANTS.ROLES.SUPER_ADMIN.role]: PROTECTED_ROUTES.regionLanding,
  [APPCONSTANTS.ROLES.REGION_ADMIN.role]: PROTECTED_ROUTES.account,
  [APPCONSTANTS.ROLES.ACCOUNT_ADMIN.role]: PROTECTED_ROUTES.ouLanding,
  [APPCONSTANTS.ROLES.OPERATING_UNIT_ADMIN.role]: PROTECTED_ROUTES.site
};
