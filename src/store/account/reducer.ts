import * as ACCOUNT_TYPES from './actionTypes';

import { AccountActions, IAccountState } from './types';

const initialState: IAccountState = {
  account: {
    name: '',
    _id: '',
    tenant_id: ''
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
    default:
      return {
        ...state
      };
  }
};

export default accountReducer;
