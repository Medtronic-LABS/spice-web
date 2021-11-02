import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.account.loading;
const getAccounts = (state: AppState) => state.account.accounts;
const getAccount = (state: AppState) => state.account.account;

const getAccountsCount = (state: AppState) => state.account.total;

export const getAccountsLoadingSelector = createSelector(getLoading, (loading) => loading);

export const getAccountsSelector = createSelector(getAccounts, (accounts) => accounts);

export const getAccountsCountSelector = createSelector(getAccountsCount, (accountCount) => accountCount);

export const accountSelector = createSelector(getAccount, (account) => account);
