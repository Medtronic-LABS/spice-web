import { createSelector } from 'reselect';

import { AppState } from '../rootReducer';

const getIsLoggedIn = (state: AppState) => state.user.isLoggedIn;
const getIsLoggingIn = (state: AppState) => state.user.loggingIn;

export const getIsLoggedInSelector = createSelector(
  getIsLoggedIn,
  (isLoggedIn) => isLoggedIn
);

export const getIsLoggingInSelector = createSelector(
  getIsLoggingIn,
  (loggingIn) => loggingIn
);
