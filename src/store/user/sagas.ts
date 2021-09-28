import { SagaIterator } from 'redux-saga';
import { all, call, put, takeLatest } from 'redux-saga/effects';
import crypto from 'crypto';

import {
  loginFailure,
  loginSuccess,
  logoutFailure,
  logoutSuccess
} from './actions';
import { LOGIN_REQUEST, LOGOUT_REQUEST } from './actionTypes';
import { ILoginRequest } from './types';
import * as userService from '../../services/userAPI';
import APPCONSTANTS from '../../constants/appConstants';
import sessionStorageServices from '../../global/sessionStorageServices';
import localStorageServices from '../../global/localStorageServices';
import { encryptData } from '../../utils/commonUtils';

/*
  Worker Saga: Fired on FETCH_TODO_REQUEST action
*/
function* login({
  username,
  password,
  rememberMe
}: ILoginRequest): SagaIterator {
  try {
    const hmac = crypto.createHmac(
      APPCONSTANTS.HASH_ALGORITM,
      process.env.REACT_APP_PASSWORD_HASH_KEY as string
    );
    hmac.update(password);
    const hashedPassword = hmac.digest('hex');
    const {
      data: { email, firstName, lastName, _id: userId, token }
    } = yield call(userService.login, username, hashedPassword);
    sessionStorageServices.setItem(APPCONSTANTS.AUTHTOKEN, token);
    updateRememberMe(username, password, rememberMe);
    yield put(
      loginSuccess({
        email,
        firstName,
        lastName,
        userId
      })
    );
  } catch (e) {
    yield put(loginFailure({ error: e.message }));
  }
}

function* logout(): SagaIterator {
  try {
    yield call(userService.logout);
    sessionStorageServices.deleteItem(APPCONSTANTS.AUTHTOKEN);
    yield put(logoutSuccess());
  } catch (e) {
    sessionStorageServices.deleteItem(APPCONSTANTS.AUTHTOKEN);
    yield put(logoutFailure());
  }
}

function updateRememberMe(
  username: string,
  password: string,
  rememberMe: boolean
) {
  try {
    if (rememberMe) {
      localStorageServices.setItems([
        { key: APPCONSTANTS.USERNAME, value: username },
        { key: APPCONSTANTS.PASSWORD, value: encryptData(password) },
        { key: APPCONSTANTS.REMEMBER_ME, value: rememberMe }
      ]);
    } else {
      localStorageServices.deleteItems([
        APPCONSTANTS.USERNAME,
        APPCONSTANTS.PASSWORD,
        APPCONSTANTS.REMEMBER_ME
      ]);
    }
  } catch (e) {
    console.error('Error occured', e);
  }
}

/*
  Starts worker saga on latest dispatched `FETCH_TODO_REQUEST` action.
  Allows concurrent increments.
*/
function* userSaga() {
  yield all([takeLatest(LOGIN_REQUEST, login)]);
  yield all([takeLatest(LOGOUT_REQUEST, logout)]);
}

export default userSaga;
