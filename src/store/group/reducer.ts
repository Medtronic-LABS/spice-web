import * as GROUP_ACTION_TYPES from './actionTypes';

import { GroupActions, IGroupState } from './types';

const initialState: IGroupState = {
  loading: false,
  total: 0,
  groupList: [
    {
      _id: '',
      name: '',
      site: '',
      tenant_id: '',
      is_active: true,
      created_at: ''
    }
  ],
  languageList: [],
  languageDropdownLoading: false,
  error: null
};

const groupReducer = (state: IGroupState = initialState, action: GroupActions) => {
  switch (action.type) {
    case GROUP_ACTION_TYPES.FETCH_GROUP_LIST_REQUEST:
    case GROUP_ACTION_TYPES.FETCH_GROUP_DETAIL_REQUEST:
    case GROUP_ACTION_TYPES.UPDATE_GROUP_DETAIL_REQUEST:
    case GROUP_ACTION_TYPES.CREATE_GROUP_REQUEST:
      return {
        ...state,
        loading: true
      };
    case GROUP_ACTION_TYPES.FETCH_GROUP_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        total: action.payload.total || 0,
        groupList: action.payload.groups || []
      };
    case GROUP_ACTION_TYPES.FETCH_GROUP_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case GROUP_ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_SUCCESS:
      return {
        ...state,
        languageDropdownLoading: false,
        languageList: action.payload.languageList || []
      };
    case GROUP_ACTION_TYPES.FETCH_GROUP_DETAIL_SUCCESS:
      return {
        ...state,
        loading: false,
        group: action.groupDetails
      };
    case GROUP_ACTION_TYPES.UPDATE_GROUP_DETAIL_SUCCESS:
    case GROUP_ACTION_TYPES.CREATE_GROUP_SUCCESS:
    case GROUP_ACTION_TYPES.UPDATE_GROUP_DETAIL_FAILURE:
      return {
        ...state,
        loading: false
      };
    case GROUP_ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_REQUEST:
      return {
        ...state,
        languageDropdownLoading: true,
        languageList: []
      };
    case GROUP_ACTION_TYPES.FETCH_LANGUAGE_DROPDOWN_FAILURE:
      return {
        ...state,
        languageDropdownLoading: false,
        error: action.error
      };
    case GROUP_ACTION_TYPES.FETCH_GROUP_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case GROUP_ACTION_TYPES.CREATE_GROUP_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case GROUP_ACTION_TYPES.CLEAR_DROPDOWN_VALUES:
      return {
        ...state,
        languageList: []
      };
    case GROUP_ACTION_TYPES.CLEAR_GROUP_LIST:
      return {
        ...state,
        groupList: []
      };
    default:
      return state;
  }
};

export default groupReducer;
