import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getFailedSyncList = (state: AppState) => state.failedSync.failedSyncList;
const getLoading = (state: AppState) => state.failedSync.loading;
const getTotalCount = (state: AppState) => state.failedSync.totalCount;
const getError = (state: AppState) => state.failedSync.error;

export const failedSyncListSelector = createSelector(getFailedSyncList, (failedSyncList) => failedSyncList);

export const failedSyncLoadingSelector = createSelector(getLoading, (loading) => loading);

export const failedSyncTotalCountSelector = createSelector(getTotalCount, (totalCount) => totalCount);

export const failedSyncErrorSelector = createSelector(getError, (error) => error);
