import { OperatingUnitActions, IOperatingUnitState } from './types';
import * as ACTION_TYPES from './actionTypes';

const initialState: IOperatingUnitState = {
  operatingUnitList: [],
  listTotal: 0,
  operatingUnitDetail: {
    _id: '',
    users: [],
    name: '',
    email: '',
    country: '',
    address: '',
    tenant_id: '',
    pincode: '',
    manager_name: '',
    manager_phone_number: '',
    accounts: { _id: '', name: '' },
    county: { _id: '', name: '' }
  },
  operatingUnitDashboardList: [],
  error: null,
  total: 0,
  loading: false,
  loadingMore: false
};

const operatingUnitReducer = (
  state: IOperatingUnitState = initialState,
  action: OperatingUnitActions
): IOperatingUnitState => {
  switch (action.type) {
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_REQUEST:
      return {
        ...state,
        [action.isLoadMore ? 'loadingMore' : 'loading']: true
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        operatingUnitDashboardList: action.payload.isLoadMore
          ? [...state.operatingUnitDashboardList, ...action.payload.operatingUnitDashboardList]
          : action.payload.operatingUnitDashboardList,
        total: action.payload.isLoadMore ? state.total : action.payload.total
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DASHBOARD_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_REQUEST:
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_REQUEST:
    case ACTION_TYPES.CREATE_OPERATING_UNIT_REQUEST:
      return {
        ...state,
        loading: true
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_SUCCESS:
      return {
        ...state,
        operatingUnitDetail: action.payload,
        operatingUnit: action.payload,
        loading: false
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error,
        operatingUnitDetail: initialState.operatingUnitDetail
      };
    case ACTION_TYPES.SEACRH_OPERATING_UNIT_USER_SUCCESS:
      return {
        ...state,
        loading: false,
        operatingUnitDetail: { ...state.operatingUnitDetail, users: action.payload }
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_SUCCESS:
      return {
        ...state,
        operatingUnitList: action.payload.operatingUnitList,
        listTotal: action.payload.total,
        loading: false
      };
    case ACTION_TYPES.FETCH_OPERATING_UNIT_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case ACTION_TYPES.CREATE_OPERATING_UNIT_SUCCESS:
    case ACTION_TYPES.CREATE_OPERATING_UNIT_FAILURE:
      return {
        ...state,
        loading: false
      };
    default:
      return state;
  }
};

export default operatingUnitReducer;
