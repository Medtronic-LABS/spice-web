import * as GROUP_ACTION_TYPES from './actionTypes';

import { GroupActions, IGroupState } from './types';

const initialState: IGroupState = {
  loading: false,
  error: null,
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
  ]
};

const groupReducer = (state: IGroupState = initialState, action: GroupActions) => {
  switch (action.type) {
    case GROUP_ACTION_TYPES.FETCH_GROUP_LIST_REQUEST:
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

    default:
      return state;
  }
};

export default groupReducer;
