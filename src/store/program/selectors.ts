import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.program.loading;
const getProgramListDetails = (state: AppState) => state.program.programList;

export const programLoadingSelector = createSelector(getLoading, (loading) => loading);
export const programListSelector = createSelector(getProgramListDetails, (programList) => programList);
