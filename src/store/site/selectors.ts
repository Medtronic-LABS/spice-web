import { createSelector } from 'reselect';
import { AppState } from '../rootReducer';

const getSite = (state: AppState) => state.site.site;

export const siteSelector = createSelector(getSite, (site) => site);
