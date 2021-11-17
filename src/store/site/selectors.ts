import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getSite = (state: AppState) => state.site.site;
const getLoading = (state: AppState) => state.site.loading;
const getTotal = (state: AppState) => state.site.total;
const getSiteListDetails = (state: AppState) => state.site.siteList;
const getSiteAccountDropdown = (state: AppState) => state.site.accountList;
const getSiteOperatingUnitDropdown = (state: AppState) => state.site.operatingUnitList;
const getSiteCountyDropdown = (state: AppState) => state.site.countyList;
const getAccountDropdownLoading = (state: AppState) => state.site.accountDropdownLoading;
const getOperatingUnitDropdownLoading = (state: AppState) => state.site.operatingUnitDropdownLoading;
const getSiteCountyDropdownLoading = (state: AppState) => state.site.countyDropdownLoading;

export const siteSelector = createSelector(getSite, (site) => site);
export const getSiteListLoadingSelector = createSelector(getLoading, (loading) => loading);
export const getSiteListTotalSelector = createSelector(getTotal, (total) => total);
export const getSiteListSelector = createSelector(getSiteListDetails, (siteList) => siteList);
export const getSiteAccountDropdownSelector = createSelector(getSiteAccountDropdown, (accountList) => accountList);
export const getSiteOperatingUnitDropdownSelector = createSelector(
  getSiteOperatingUnitDropdown,
  (operatingUnitList) => operatingUnitList
);
export const getSiteCountyDropdownSelector = createSelector(getSiteCountyDropdown, (countyList) => countyList);
export const getAccountDropdownLoadingSelector = createSelector(getAccountDropdownLoading, (loading) => loading);
export const getOperatingUnitDropdownLoadingSelector = createSelector(
  getOperatingUnitDropdownLoading,
  (loading) => loading
);
export const getSiteCountyDropdownLoadingSelector = createSelector(getSiteCountyDropdownLoading, (loading) => loading);
