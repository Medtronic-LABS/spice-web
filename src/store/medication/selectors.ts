import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getLoading = (state: AppState) => state.medication.loading;
const getMedicationList = (state: AppState) => state.medication.list;
const getMedicationListCount = (state: AppState) => state.medication.total;
const getMedicationClassifications = (state: AppState) => state.medication.classifications;
const getMedicationBrands = (state: AppState) => state.medication.brands;
const getMedicationDosageForm = (state: AppState) => state.medication.dosage_forms;

export const getMedicationLoadingSelector = createSelector(getLoading, (loading) => loading);
export const getMedicationListSelector = createSelector(getMedicationList, (list) => list);
export const getMedicationListCountSelector = createSelector(getMedicationListCount, (total) => total);
export const getMedicationClassificationsSelector = createSelector(
  getMedicationClassifications,
  (classifications) => classifications
);
export const getMedicationBrandsSelector = createSelector(getMedicationBrands, (brands) => brands);
export const getMedicationDosageFormsSelector = createSelector(getMedicationDosageForm, (dosageForms) => dosageForms);
