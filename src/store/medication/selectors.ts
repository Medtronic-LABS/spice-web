import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.medication.loading;
const getMedicationList = (state: AppState) => state.medication.list;
const getMedicationListCount = (state: AppState) => state.medication.total;

export const getmedicationloadingSelector = createSelector(
  getLoading,
  (loading) => loading
);

export const getMedicationListSelector = createSelector(
  getMedicationList,
  (list) => list
);
export const getMedicationListCountSelector = createSelector(
  getMedicationListCount,
  (total) => total
);
