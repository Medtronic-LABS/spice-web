import * as REGION_TYPES from './actionTypes';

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
    case REGION_TYPES.FETCH_REGIONS_REQUEST:
      return {
        ...state,
        [action.isLoadMore ? 'loadingMore' : 'loading']: true
      };
    case REGION_TYPES.FETCH_REGIONS_SUCCESS:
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
    case REGION_TYPES.FETCH_REGIONS_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        error: action.payload.error
      };
    case REGION_TYPES.CREATE_REGION_REQUEST:
      return {
        ...state,
        loading: true
      };
    case REGION_TYPES.CREATE_REGION_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null
      };
    case REGION_TYPES.CREATE_REGION_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload.error
      };
    default:
      return {
        ...state
      };
  }
};

export default regionReducer;
