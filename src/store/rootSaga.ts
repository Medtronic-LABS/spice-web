import { all, fork } from 'redux-saga/effects';

import todoSaga from './todo/sagas';
import userSaga from './user/sagas';
import regionSaga from './region/sagas';
import medicationSaga from './medication/sagas';
import accountSaga from './account/sagas';

export function* rootSaga() {
  yield all([fork(todoSaga)]);
  yield all([fork(userSaga)]);
  yield all([fork(regionSaga)]);
  yield all([fork(medicationSaga)]);
  yield all([fork(accountSaga)]);
}
