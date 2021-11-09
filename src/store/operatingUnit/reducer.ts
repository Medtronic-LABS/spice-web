import { OperatingUnitActions, IOperatingUnitState } from './types';
import * as ACTION_TYPES from './actionTypes';

const initialState: IOperatingUnitState = {
  operatingUnitList: [],
  operatingUnitDashboardList: [],
  total: 0,
  loading: false,
  loadingMore: false
};

const operatingUnitReducer = (
  state: IOperatingUnitState = initialState,
  action: OperatingUnitActions
): IOperatingUnitState => {
  switch (action.type) {
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST:
      return {
        ...state,
        [action.isLoadMore ? 'loadingMore' : 'loading']: true
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        operatingUnitDashboardList: action.payload.isLoadMore
          ? [...state.operatingUnitDashboardList, ...action.payload.operatingUnitDashboardList]
          : action.payload.operatingUnitDashboardList,
        total: action.payload.isLoadMore ? state.total : action.payload.total
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false
      };
    default:
      return state;
  }
};

export default operatingUnitReducer;
