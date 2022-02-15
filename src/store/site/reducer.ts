import * as SITE_ACTION_TYPES from '../site/actionTypes';

import { SiteActions, ISiteState } from './types';

const initialState: ISiteState = {
  total: 0,
  site: {
    name: '',
    site_type: '',
    email: '',
    account: { _id: '', name: '', email: '', tenant_id: '' },
    operating_unit: { _id: '', name: '', email: '', tenant_id: '' },
    address_1: '',
    address_2: '',
    county: {
      _id: '',
      name: ''
    },
    postal_code: '',
    phone_number: '',
    location: '',
    culture: {
      _id: '',
      name: '',
      is_deleted: true,
      code: ''
    },
    address_use: '',
    address_type: '',
    sub_county: {
      _id: '',
      name: ''
    },
    city: { label: '', value: { Latitude: 0, Longitude: 0 } },
    country: '',
    site_level: {
      label: '',
      value: ''
    },
    _id: '',
    tenant_id: ''
  },
  siteList: [
    {
      _id: '',
      name: '',
      site_type: '',
      tenant_id: '',
      email: '',
      culture: '',
      site_level: '',
      address1: '',
      operating_unit: {
        _id: '',
        name: ''
      }
    }
  ],
  siteDashboardList: [
    {
      _id: '',
      name: '',
      site_type: '',
      tenant_id: '',
      sub_county: ''
    }
  ],
  siteUserList: [],
  loading: false,
  error: null,
  accountList: [],
  accountDropdownLoading: false,
  countyList: [],
  countyDropdownLoading: false,
  subCountyList: [],
  subCountyDropdownLoading: false,
  operatingUnitList: [],
  operatingUnitDropdownLoading: false,
  cultureList: [],
  cultureListLoading: false,
  loadingMore: false
};

const siteReducer = (state: ISiteState = initialState, action: SiteActions) => {
  switch (action.type) {
    case SITE_ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_REQUEST:
      return {
        ...state,
        [action.isLoadMore ? 'loadingMore' : 'loading']: true
      };
    case SITE_ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        loadingMore: false,
        siteDashboardList: action.payload.isLoadMore
          ? [...state.siteDashboardList, ...action.payload.siteDashboardList]
          : action.payload.siteDashboardList,
        total: action.payload.isLoadMore ? state.total : action.payload.total
      };
    case SITE_ACTION_TYPES.FETCH_SITE_DASHBOARD_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        loadingMore: false
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        total: action.payload.total || 0,
        siteList: action.payload.sites || []
      };
    case SITE_ACTION_TYPES.CLEAR_SITE_LIST:
      return {
        ...state,
        total: 0,
        siteList: []
      };
    case SITE_ACTION_TYPES.FETCH_SITE_USER_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        total: action.payload.total || 0,
        siteUserList: action.payload.siteUsers || []
      };
    case SITE_ACTION_TYPES.CLEAR_SITE_USER_LIST:
      return {
        ...state,
        total: 0,
        siteUserList: []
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
    case SITE_ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_SUCCESS:
      return {
        ...state,
        subCountyDropdownLoading: false,
        subCountyList: action.payload.subCountyList || []
      };
    case SITE_ACTION_TYPES.FETCH_CULTURE_DROPDOWN_SUCCESS:
      return {
        ...state,
        cultureListLoading: false,
        cultureList: action.payload.cultureList || []
      };
    case SITE_ACTION_TYPES.CREATE_SITE_SUCCESS:
    case SITE_ACTION_TYPES.UPDATE_SITE_DETAILS_SUCCESS:
    case SITE_ACTION_TYPES.CREATE_SITE_USER_SUCCESS:
    case SITE_ACTION_TYPES.UPDATE_SITE_USER_SUCCESS:
    case SITE_ACTION_TYPES.DELETE_SITE_USER_SUCCESS:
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
    case SITE_ACTION_TYPES.CLEAR_SITE_SUMMARY:
      return {
        ...state,
        site: initialState.site
      };
    case SITE_ACTION_TYPES.SET_SITE_SUMMARY:
      return {
        ...state,
        site: { ...state.site, ...action.data },
        loading: false
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_REQUEST:
    case SITE_ACTION_TYPES.CREATE_SITE_REQUEST:
    case SITE_ACTION_TYPES.FETCH_SITE_SUMMARY_REQUEST:
    case SITE_ACTION_TYPES.UPDATE_SITE_DETAILS_REQUEST:
    case SITE_ACTION_TYPES.CREATE_SITE_USER_REQUEST:
    case SITE_ACTION_TYPES.UPDATE_SITE_USER_REQUEST:
    case SITE_ACTION_TYPES.FETCH_SITE_USER_LIST_REQUEST:
    case SITE_ACTION_TYPES.DELETE_SITE_USER_REQUEST:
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
    case SITE_ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_REQUEST:
      return {
        ...state,
        subCountyList: [],
        subCountyDropdownLoading: true
      };
    case SITE_ACTION_TYPES.FETCH_CULTURE_DROPDOWN_REQUEST:
      return {
        ...state,
        cultureList: [],
        cultureListLoading: true
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_FAILURE:
    case SITE_ACTION_TYPES.CREATE_SITE_FAILURE:
    case SITE_ACTION_TYPES.FETCH_SITE_SUMMARY_FAILURE:
    case SITE_ACTION_TYPES.UPDATE_SITE_DETAILS_FAILURE:
    case SITE_ACTION_TYPES.CREATE_SITE_USER_FAILURE:
    case SITE_ACTION_TYPES.UPDATE_SITE_USER_FAILURE:
    case SITE_ACTION_TYPES.FETCH_SITE_USER_LIST_FAILURE:
    case SITE_ACTION_TYPES.DELETE_SITE_USER_FAILURE:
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
    case SITE_ACTION_TYPES.FETCH_SUB_COUNTY_DROPDOWN_FAILURE:
      return {
        ...state,
        subCountyDropdownLoading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.FETCH_CULTURE_DROPDOWN_FAILURE:
      return {
        ...state,
        cultureListLoading: false,
        error: action.error
      };
    case SITE_ACTION_TYPES.CLEAR_DROPDOWN_VALUES:
      return {
        ...state,
        operatingUnitList: [],
        accountList: [],
        countyList: [],
        subCountyList: [],
        cultureList: []
      };
    default:
      return state;
  }
};

export default siteReducer;
