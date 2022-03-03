import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.group.loading;
const getTotal = (state: AppState) => state.group.total;
const getGroupListDetails = (state: AppState) => state.group.groupList;
const getGroupDetails = (state: AppState) => state.group.group;
const getLanguageDropdown = (state: AppState) => state.group.languageList;
const getLanguageDropdownLoading = (state: AppState) => state.group.languageDropdownLoading;

export const groupLoadingSelector = createSelector(getLoading, (loading) => loading);
export const groupListTotalSelector = createSelector(getTotal, (total) => total);
export const groupListSelector = createSelector(getGroupListDetails, (groupList) => groupList);
export const groupDetailsSelector = createSelector(getGroupDetails, (groupDetails) => groupDetails);
export const languageDropdownSelector = createSelector(getLanguageDropdown, (languageDropdown) => languageDropdown);

export const languageDropdownLoadingSelector = createSelector(
  getLanguageDropdownLoading,
  (languageDropdownLoading) => languageDropdownLoading
);
