import { combineReducers } from 'redux';
import userReducer from './user/reducer';
import regionReducer from './region/reducer';
import healthFacilityReducer from './healthFacility/reducer';
import medicationReducer from './medication/reducer';
import workflowReducer from './workflow/reducer';
import labtestReducer from './labTest/reducer';
import districtReducer from './district/reducer';
import chiefdomReducer from './chiefdom/reducer';
import programReducer from './program/reducer';
import commonReducer from './common/reducer';
import branchReducer from './branch/reducer';
import divisionReducer from './division/reducer';
import failedSyncReducer from './failedSync/reducer';
import deviceWhitelistReducer from './deviceWhitelist/reducer';

const appReducer = combineReducers({
  user: userReducer,
  region: regionReducer,
  healthFacility: healthFacilityReducer,
  medication: medicationReducer,
  labtest: labtestReducer,
  workflow: workflowReducer,
  district: districtReducer,
  chiefdom: chiefdomReducer,
  program: programReducer,
  common: commonReducer,
  branch: branchReducer,
  division: divisionReducer,
  failedSync: failedSyncReducer,
  deviceWhitelist: deviceWhitelistReducer
});

const rootReducer = (state: any, action: any) => {
  if (action.type === 'RESET_STORE') {
    state = undefined;
  }
  return appReducer(state, action);
};
export type AppState = ReturnType<typeof rootReducer>;

export default rootReducer;
