import * as ACTION_TYPES from './actionTypes';

import { RegionActions, IRegionState } from './types';

const initialState: IRegionState = {
  regions: [],
  total: 0,
  loading: false,
  loadingMore: false,
  error: null
};

const regionReducer = (
  state = initialState,
  action: RegionActions
): IRegionState => {
  switch (action.type) {
    case ACTION_TYPES.FETCH_REGIONS_REQUEST:
      return {
        ...state,
        [action.isLoadMore ? 'loadingMore' : 'loading']: true
      };
    case ACTION_TYPES.FETCH_REGIONS_SUCCESS:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        regions: action.payload.isLoadMore
          ? [...state.regions, ...action.payload.regions]
          : action.payload.regions,
        total: action.payload.isLoadMore ? state.total : action.payload.total,
        error: null
      };
    case ACTION_TYPES.FETCH_REGIONS_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        error: action.payload.error
      };
    default:
      return {
        ...state
      };
  }
};

export default regionReducer;
