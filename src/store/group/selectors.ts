import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.group.loading;
const getTotal = (state: AppState) => state.group.total;
const getGroupListDetails = (state: AppState) => state.group.groupList;
const getGroupDetails = (state: AppState) => state.group.group;
const getAccountDropdown = (state: AppState) => state.group.accountList;
const getOperatingUnitDropdown = (state: AppState) => state.group.operatingUnitList;
const getSiteListDropdown = (state: AppState) => state.group.siteList;
const getLanguageDropdown = (state: AppState) => state.group.languageList;
const getAccountDropdownLoading = (state: AppState) => state.group.accountDropdownLoading;
const getOperatingUnitDropdownLoading = (state: AppState) => state.group.operatingUnitDropdownLoading;
const getSiteListDropdownLoading = (state: AppState) => state.group.siteDropdownLoading;
const getLanguageDropdownLoading = (state: AppState) => state.group.languageDropdownLoading;

export const groupLoadingSelector = createSelector(getLoading, (loading) => loading);
export const groupListTotalSelector = createSelector(getTotal, (total) => total);
export const groupListSelector = createSelector(getGroupListDetails, (groupList) => groupList);
export const groupDetailsSelector = createSelector(getGroupDetails, (groupDetails) => groupDetails);
export const accountDropdownSelector = createSelector(getAccountDropdown, (accountDropdown) => accountDropdown);
export const operatingUnitDropdownSelector = createSelector(
  getOperatingUnitDropdown,
  (operatingUnitDropdown) => operatingUnitDropdown
);
export const siteListDropdownSelector = createSelector(getSiteListDropdown, (siteListDropdown) => siteListDropdown);
export const languageDropdownSelector = createSelector(getLanguageDropdown, (languageDropdown) => languageDropdown);
export const accountDropdownLoadingSelector = createSelector(
  getAccountDropdownLoading,
  (accountDropdownLoading) => accountDropdownLoading
);
export const operatingUnitDropdownLoadingSelector = createSelector(
  getOperatingUnitDropdownLoading,
  (operatingUnitDropdownLoading) => operatingUnitDropdownLoading
);
export const siteListDropdownLoadingSelector = createSelector(
  getSiteListDropdownLoading,
  (siteListDropdownLoading) => siteListDropdownLoading
);
export const languageDropdownLoadingSelector = createSelector(
  getLanguageDropdownLoading,
  (languageDropdownLoading) => languageDropdownLoading
);
