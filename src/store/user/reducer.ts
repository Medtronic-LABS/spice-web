import APPCONSTANTS from '../../constants/appConstants';
import sessionStorageServices from '../../global/sessionStorageServices';
import { LOGIN_REQUEST, LOGIN_SUCCESS, LOGIN_FAILURE } from './actionTypes';

import { UserActions, IUserState } from './types';

const initialState: IUserState = {
  isLoggedIn: Boolean(sessionStorageServices.getItem(APPCONSTANTS.AUTHTOKEN)),
  loggingIn: false,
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
    case LOGIN_REQUEST:
      return {
        ...state,
        loggingIn: true
      };
    case LOGIN_SUCCESS:
      return {
        ...state,
        loggingIn: false,
        isLoggedIn: true,
        user: action.payload,
        error: null
      };
    case LOGIN_FAILURE:
      return {
        ...state,
        loggingIn: false,
        isLoggedIn: false,
        user: initialState.user,
        error: action.payload.error
      };
    default:
      return {
        ...state
      };
  }
};

export default todoReducer;
