import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getOperatingUnit = (state: AppState) => state.operatingUnit.operatingUnit;

export const operatingUnitSelector = createSelector(
  getOperatingUnit,
  (operatingUnit) => operatingUnit
);
