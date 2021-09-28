import { createSelector } from 'reselect';

import { AppState } from '../rootReducer';

const getIsLoggedIn = (state: AppState) => state.user.isLoggedIn;
const getIsLoggingIn = (state: AppState) => state.user.loggingIn;
const getIsLoggingOut = (state: AppState) => state.user.loggingOut;
const getFirstName = (state: AppState) => state.user.user.firstName;
const getLastName = (state: AppState) => state.user.user.lastName;

export const getIsLoggedInSelector = createSelector(
  getIsLoggedIn,
  (isLoggedIn) => isLoggedIn
);

export const getIsLoggingInSelector = createSelector(
  getIsLoggingIn,
  (loggingIn) => loggingIn
);

export const getIsLoggingOutSelector = createSelector(
  getIsLoggingOut,
  (loggingOut) => loggingOut
);

export const firstNameSelector = createSelector(
  getFirstName,
  (firstName) => firstName
);

export const lastNameSelector = createSelector(
  getLastName,
  (lastName) => lastName
);
