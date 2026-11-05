import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getDeviceWhitelist = (state: AppState) => state.deviceWhitelist.deviceWhitelist;
const getLoading = (state: AppState) => state.deviceWhitelist.loading;
const getTotalCount = (state: AppState) => state.deviceWhitelist.totalCount;

export const deviceWhitelistSelector = createSelector(getDeviceWhitelist, (deviceWhitelist) => deviceWhitelist);

export const deviceWhitelistLoadingSelector = createSelector(getLoading, (loading) => loading);

export const deviceWhitelistTotalCountSelector = createSelector(getTotalCount, (totalCount) => totalCount);
