import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.labtest.loading;
const getLabtests = (state: AppState) => state.labtest.lab_tests;

const getLabtestsCount = (state: AppState) => state.labtest.total;

export const labtestLoadingSelector = createSelector(getLoading, (loading) => loading);

export const labtestsSelector = createSelector(getLabtests, (labtests) => labtests);

export const labtestCountSelector = createSelector(getLabtestsCount, (labtestCount) => labtestCount);
