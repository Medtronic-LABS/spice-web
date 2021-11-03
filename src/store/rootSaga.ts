import { all, fork } from 'redux-saga/effects';

import userSaga from './user/sagas';
import regionSaga from './region/sagas';
import medicationSaga from './medication/sagas';
import accountSaga from './account/sagas';
import siteSaga from './site/sagas';

export function* rootSaga() {
  yield all([fork(userSaga)]);
  yield all([fork(regionSaga)]);
  yield all([fork(medicationSaga)]);
  yield all([fork(accountSaga)]);
  yield all([fork(siteSaga)]);
}
