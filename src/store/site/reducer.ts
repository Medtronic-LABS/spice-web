import * as SITE_ACTION_TYPES from '../site/actionTypes';

import { SiteActions, ISiteState } from './types';

const initialState: ISiteState = {
  total: 0,
  siteList: [
    {
      _id: '',
      name: '',
      site_type: '',
      tenant_id: '',
      email: '',
      address1: '',
      operatingunit: {
        _id: '',
        name: ''
      }
    }
  ],
  loading: false,
  error: null,
  accountList: [],
  accountDropdownLoading: true,
  countyList: [],
  countyDropdownLoading: true,
  operatingUnitList: [],
  operatingUnitDropdownLoading: false
};

const siteReducer = (state: ISiteState = initialState, action: SiteActions) => {
  switch (action.type) {
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        total: action.payload.total || 0,
        siteList: action.payload.sites || []
      };
    case SITE_ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_SUCCESS:
      return {
        ...state,
        accountDropdownLoading: false,
        accountList: action.payload.accountList || []
      };
    case SITE_ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_SUCCESS:
      return {
        ...state,
        operatingUnitDropdownLoading: false,
        operatingUnitList: action.payload.operatingUnitList || []
      };
    case SITE_ACTION_TYPES.FETCH_COUNTY_DROPDOWN_SUCCESS:
      return {
        ...state,
        countyDropdownLoading: false,
        countyList: action.payload.countyList || []
      };
    case SITE_ACTION_TYPES.CREATE_SITE_SUCCESS:
      return {
        ...state,
        loading: false
      };
    case SITE_ACTION_TYPES.FETCH_SITE_SUMMARY_SUCCESS:
      return {
        ...state,
        site: action.payload,
        loading: false
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_REQUEST:
    case SITE_ACTION_TYPES.CREATE_SITE_REQUEST:
    case SITE_ACTION_TYPES.FETCH_SITE_SUMMARY_REQUEST:
      return {
        ...state,
        loading: true
      };
    case SITE_ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_REQUEST:
      return {
        ...state,
        accountList: [],
        accountDropdownLoading: true
      };
    case SITE_ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_REQUEST:
      return {
        ...state,
        operatingUnitList: [],
        operatingUnitDropdownLoading: true
      };
    case SITE_ACTION_TYPES.FETCH_COUNTY_DROPDOWN_REQUEST:
      return {
        ...state,
        countyList: [],
        countyDropdownLoading: true
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_FAILURE:
    case SITE_ACTION_TYPES.CREATE_SITE_FAILURE:
    case SITE_ACTION_TYPES.FETCH_SITE_SUMMARY_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.FETCH_SITE_USERS_FAILURE:
      return {
        ...state,
        error: action.error
      };
    case SITE_ACTION_TYPES.FETCH_ACCOUNT_DROPDOWN_FAILURE:
      return {
        ...state,
        accountDropdownLoading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.FETCH_OPERATING_UNIT_DROPDOWN_FAILURE:
      return {
        ...state,
        operatingUnitDropdownLoading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.FETCH_COUNTY_DROPDOWN_FAILURE:
      return {
        ...state,
        countyDropdownLoading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.CLEAR_DROPDOWN_VALUES:
      return {
        ...state,
        operatingUnitList: [],
        accountList: [],
        countyList: []
      };
    default:
      return state;
  }
};

export default siteReducer;
