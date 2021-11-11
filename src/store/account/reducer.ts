import * as ACCOUNT_TYPES from './actionTypes';

import { AccountActions, IAccountState } from './types';

const initialState: IAccountState = {
  account: {
    name: '',
    _id: '',
    tenant_id: '',
    country_code: '',
    is_users_restricted: false,
    max_no_of_users: '',
    phone_number: '',
    email: '',
    users: []
  },
  accounts: [],
  total: 0,
  loading: false,
  error: null
};

const accountReducer = (state = initialState, action: AccountActions): IAccountState => {
  switch (action.type) {
    case ACCOUNT_TYPES.FETCH_ACCOUNTS_REQUEST:
      return {
        ...state,
        loading: true
      };
    case ACCOUNT_TYPES.FETCH_ACCOUNTS_SUCCESS:
      return {
        ...state,
        loading: false,
        accounts: action.payload.accounts,
        total: action.payload.total,
        error: null
      };
    case ACCOUNT_TYPES.FETCH_ACCOUNTS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case ACCOUNT_TYPES.CREATE_ACCOUNT_REQUEST:
      return {
        ...state,
        loading: true
      };
    case ACCOUNT_TYPES.CREATE_ACCOUNT_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null
      };
    case ACCOUNT_TYPES.CREATE_ACCOUNT_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error,
        account: initialState.account
      };
    case ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_SUCCESS:
      return {
        ...state,
        account: action.payload,
        loading: false
      };
    case ACCOUNT_TYPES.SEACRH_ACCOUNT_USER_SUCCESS:
      return {
        ...state,
        loading: false,
        account: { ...state.account, users: action.payload }
      };
    case ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST:
      return {
        ...state,
        loading: true
      };
    default:
      return {
        ...state
      };
  }
};

export default accountReducer;
