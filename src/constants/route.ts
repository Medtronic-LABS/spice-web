export const PUBLIC_ROUTES = {
  login: '/',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password/:token'
};

export const PROTECTED_ROUTES = {
  home: '/home',
  todo: '/todo',
  region: '/region',
  account: '/account',
  ou: '/ou',
  site: '/site',
  createRegion: '/create-region',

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

  labTestByRegion: '/region/:regionId/lab-test'
};
