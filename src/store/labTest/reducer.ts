import * as ACTION_TYPES from './actionTypes';

import { LabtestActions, ILabtestState } from './types';

const initialState: ILabtestState = {
  lab_tests: [
    {
      _id: '',
      name: '',
      is_active: true,
      tenant_id: '',
      country: ''
    }
  ],
  total: 0,
  loading: false,
  error: null
};

const labtestReducer = (state = initialState, action: LabtestActions): ILabtestState => {
  switch (action.type) {
    case ACTION_TYPES.CREATE_LABTEST_REQUEST:
    case ACTION_TYPES.FETCH_LABTEST_REQUEST:
    case ACTION_TYPES.UPDATE_LABTEST_REQUEST:
    case ACTION_TYPES.DELETE_LABTEST_REQUEST:
    case ACTION_TYPES.FETCH_LABTEST_BY_ID_REQUEST:
      return {
        ...state,
        loading: true
      };
    case ACTION_TYPES.CREATE_LABTEST_SUCCESS:
    case ACTION_TYPES.UPDATE_LABTEST_SUCCESS:
    case ACTION_TYPES.DELETE_LABTEST_SUCCESS:
    case ACTION_TYPES.FETCH_LABTEST_BY_ID_SUCCESS:
    case ACTION_TYPES.FETCH_LABTEST_BY_ID_FAILURE:
      return {
        ...state,
        loading: false,
        error: null
      };
    case ACTION_TYPES.FETCH_LABTEST_SUCCESS:
      return {
        ...state,
        lab_tests: action.payload.labtests,
        total: action.payload.total,
        loading: false
      };
    case ACTION_TYPES.FETCH_LABTEST_FAILURE:
    case ACTION_TYPES.UPDATE_LABTEST_FAILURE:
    case ACTION_TYPES.DELETE_LABTEST_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case ACTION_TYPES.CREATE_LABTEST_FAILURE:
      return {
        ...state,
        loading: false
      };
    default:
      return {
        ...state
      };
  }
};

export default labtestReducer;
