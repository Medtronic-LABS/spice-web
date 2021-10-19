import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getAccount = (state: AppState) => state.account.account;

export const accountSelector = createSelector(getAccount, (account) => account);
