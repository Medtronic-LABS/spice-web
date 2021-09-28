import APPCONSTANTS from '../../constants/appConstants';
import sessionStorageServices from '../../global/sessionStorageServices';
import * as ACTION_TYPES from './actionTypes';

import { UserActions, IUserState } from './types';

const initialState: IUserState = {
  isLoggedIn: Boolean(sessionStorageServices.getItem(APPCONSTANTS.AUTHTOKEN)),
  loggingIn: false,
  loggingOut: false,
  user: {
    email: '',
    firstName: '',
    lastName: '',
    userId: ''
  },
  error: null
};

const todoReducer = (state = initialState, action: UserActions): IUserState => {
  switch (action.type) {
    case ACTION_TYPES.LOGIN_REQUEST:
      return {
        ...state,
        loggingIn: true
      };
    case ACTION_TYPES.LOGIN_SUCCESS:
      return {
        ...state,
        loggingIn: false,
        isLoggedIn: true,
        user: action.payload,
        error: null
      };
    case ACTION_TYPES.LOGIN_FAILURE:
      return {
        ...state,
        loggingIn: false,
        isLoggedIn: false,
        user: initialState.user,
        error: action.payload.error
      };
    case ACTION_TYPES.LOGOUT_REQUEST:
      return {
        ...state,
        loggingOut: true
      };
    case ACTION_TYPES.LOGOUT_SUCCESS:
      return {
        ...state,
        isLoggedIn: false,
        loggingOut: false
      };
    case ACTION_TYPES.LOGOUT_FAILURE:
      return {
        ...state,
        isLoggedIn: false,
        loggingOut: false
      };
    default:
      return {
        ...state
      };
  }
};

export default todoReducer;
