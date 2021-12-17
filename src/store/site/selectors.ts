import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getSite = (state: AppState) => state.site.site;
const getLoading = (state: AppState) => state.site.loading;
const getTotal = (state: AppState) => state.site.total;
const getSiteListDetails = (state: AppState) => state.site.siteList;
const getSiteUserList = (state: AppState) => state.site.siteUserList;
const getSiteAccountDropdown = (state: AppState) => state.site.accountList;
const getSiteOperatingUnitDropdown = (state: AppState) => state.site.operatingUnitList;
const getSiteCountyDropdown = (state: AppState) => state.site.countyList;
const getSubCountyDropdown = (state: AppState) => state.site.subCountyList;
const getCultureDropdown = (state: AppState) => state.site.cultureList;
const getAccountDropdownLoading = (state: AppState) => state.site.accountDropdownLoading;
const getOperatingUnitDropdownLoading = (state: AppState) => state.site.operatingUnitDropdownLoading;
const getSiteCountyDropdownLoading = (state: AppState) => state.site.countyDropdownLoading;
const getSubCountyDropdownLoading = (state: AppState) => state.site.subCountyDropdownLoading;
const getCultureDropdownLoading = (state: AppState) => state.site.cultureListLoading;
const getLoadingMore = (state: AppState) => state.site.loadingMore;
const getSiteDashboardList = (state: AppState) => state.site.siteDashboardList;

export const siteSelector = createSelector(getSite, (site) => site);
export const siteLoadingSelector = createSelector(getLoading, (loading) => loading);
export const siteListTotalSelector = createSelector(getTotal, (total) => total);
export const siteListSelector = createSelector(getSiteListDetails, (siteList) => siteList);
export const siteUserListSelector = createSelector(getSiteUserList, (siteUserList) => siteUserList);
export const siteAccountDropdownSelector = createSelector(getSiteAccountDropdown, (accountList) => accountList);
export const siteOperatingUnitDropdownSelector = createSelector(
  getSiteOperatingUnitDropdown,
  (operatingUnitList) => operatingUnitList
);
export const siteCountyDropdownSelector = createSelector(getSiteCountyDropdown, (countyList) => countyList);
export const subCountyDropdownSelector = createSelector(getSubCountyDropdown, (subCountyList) => subCountyList);
export const cultureDropdownSelector = createSelector(getCultureDropdown, (cultureList) => cultureList);
export const accountDropdownLoadingSelector = createSelector(getAccountDropdownLoading, (loading) => loading);
export const operatingUnitDropdownLoadingSelector = createSelector(
  getOperatingUnitDropdownLoading,
  (loading) => loading
);
export const siteCountyDropdownLoadingSelector = createSelector(getSiteCountyDropdownLoading, (loading) => loading);
export const subCountyDropdownLoadingSelector = createSelector(getSubCountyDropdownLoading, (loading) => loading);
export const cultureDropdownLoadingSelector = createSelector(getCultureDropdownLoading, (loading) => loading);
export const siteDashboardListSelector = createSelector(getSiteDashboardList, (siteDashboardList) => siteDashboardList);
export const siteLoadingMoreSelector = createSelector(getLoadingMore, (loadingMore) => loadingMore);
