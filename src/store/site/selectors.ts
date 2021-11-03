import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getSite = (state: AppState) => state.site.site;
const getLoading = (state: AppState) => state.site.loading;
const getTotal = (state: AppState) => state.site.total;
const getSiteListDetails = (state: AppState) => state.site.siteList;

export const siteSelector = createSelector(getSite, (site) => site);
export const getSiteListLoadingSelector = createSelector(getLoading, (loading) => loading);
export const getSiteListTotalSelector = createSelector(getTotal, (total) => total);
export const getSiteListSelector = createSelector(getSiteListDetails, (siteList) => siteList);
