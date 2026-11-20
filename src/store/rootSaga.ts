import { all, fork } from 'redux-saga/effects';
import userSaga from './user/sagas';
import regionSaga from './region/sagas';
import healthFacilitySaga from './healthFacility/sagas';
import medicationSaga from './medication/sagas';
import workflowSaga from './workflow/sagas';
import labtestSaga from './labTest/sagas';
import districtSaga from './district/sagas';
import chiefdomSaga from './chiefdom/sagas';
import programSaga from './program/sagas';
import commonSaga from './common/sagas';
import branchSaga from './branch/sagas';
import divisionSaga from './division/sagas';
import failedSyncSaga from './failedSync/sagas';
import deviceWhitelistSaga from './deviceWhitelist/sagas';

export function* rootSaga() {
  yield all([fork(userSaga)]);
  yield all([fork(regionSaga)]);
  yield all([fork(healthFacilitySaga)]);
  yield all([fork(medicationSaga)]);
  yield all([fork(labtestSaga)]);
  yield all([fork(workflowSaga)]);
  yield all([fork(districtSaga)]);
  yield all([fork(chiefdomSaga)]);
  yield all([fork(programSaga)]);
  yield all([fork(commonSaga)]);
  yield all([fork(branchSaga)]);
  yield all([fork(divisionSaga)]);
  yield all([fork(failedSyncSaga)]);
  yield all([fork(deviceWhitelistSaga)]);
}
