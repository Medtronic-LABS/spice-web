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
  error: null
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
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_REQUEST:
      return {
        ...state,
        loading: true
      };
    case SITE_ACTION_TYPES.FETCH_SITE_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    default:
      return state;
  }
};

export default siteReducer;
