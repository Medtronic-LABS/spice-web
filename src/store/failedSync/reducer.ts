import * as FAILED_SYNC_TYPES from './actionTypes';
import { FailedSyncActions, IFailedSyncState } from './types';

export const initialState: IFailedSyncState = {
  failedSyncList: [],
  totalCount: 0,
  loading: false,
  error: null
};

const failedSyncReducer = (state = initialState, action = {} as FailedSyncActions): IFailedSyncState => {
  switch (action.type) {
    case FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST:
      return { ...state, loading: true };
    case FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        failedSyncList: action.payload.failedSyncList,
        totalCount: action.payload.totalCount,
        error: null
      };
    case FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_FAILURE:
      return { ...state, loading: false, error: action.error };
    case FAILED_SYNC_TYPES.CLEAR_FAILED_SYNC_LIST:
      return { ...initialState };
    default:
      return state;
  }
};

export default failedSyncReducer;
