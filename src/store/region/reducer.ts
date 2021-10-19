import * as REGION_TYPES from './actionTypes';

import { RegionActions, IRegionState } from './types';

const initialState: IRegionState = {
  regions: [],
  total: 0,
  loading: false,
  loadingMore: false,
  error: null,
  detail: {
    _id: '',
    name: '',
    country_code: '',
    phone_number: '',
    email: '',
    users: []
  }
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
    case REGION_TYPES.FETCH_REGION_DETAIL_REQUEST:
      return {
        ...state,
        loading: true
      };
    case REGION_TYPES.FETCH_REGIONS_FAILURE:
    case REGION_TYPES.FETCH_REGION_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        error: action.error
      };
    case REGION_TYPES.FETCH_REGION_DETAIL_SUCCESS:
      return {
        ...state,
        detail: action.payload,
        loading: false
      };
    case REGION_TYPES.SEACRH_REGION_USER_SUCCESS:
      return {
        ...state,
        loading: false,
        detail: { ...state.detail, users: action.payload }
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
