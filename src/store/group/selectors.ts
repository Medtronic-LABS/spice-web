import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.group.loading;
const getTotal = (state: AppState) => state.group.total;
const getGroupListDetails = (state: AppState) => state.group.groupList;

export const groupLoadingSelector = createSelector(getLoading, (loading) => loading);
export const groupListTotalSelector = createSelector(getTotal, (total) => total);
export const groupListSelector = createSelector(getGroupListDetails, (groupList) => groupList);
