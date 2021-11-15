import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.account.loading;
const getAccounts = (state: AppState) => state.account.accounts;
const getAccount = (state: AppState) => state.account.account;

const getAccountsCount = (state: AppState) => state.account.total;
const getAccountDashboardList = (state: AppState) => state.account.dashboardList;
const getLoadMore = (state: AppState) => state.account.loadingMore;

export const accountsLoadingSelector = createSelector(getLoading, (loading) => loading);

export const getAccountsSelector = createSelector(getAccounts, (accounts) => accounts);

export const accountsCountSelector = createSelector(getAccountsCount, (accountCount) => accountCount);

export const accountSelector = createSelector(getAccount, (account) => account);

export const accDashboardListSelector = createSelector(getAccountDashboardList, (dashboardList) => dashboardList);

export const accDashboardLoadingMoreSelector = createSelector(getLoadMore, (loadingMore) => loadingMore);
