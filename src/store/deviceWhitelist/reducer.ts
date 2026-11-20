import * as DEVICE_WHITELIST_TYPES from './actionTypes';
import { DeviceWhitelistActions, IDeviceWhitelistState } from './types';

export const initialState: IDeviceWhitelistState = {
  deviceWhitelist: [],
  totalCount: 0,
  loading: false,
  error: null
};

const deviceWhitelistReducer = (
  state = initialState,
  action = {} as DeviceWhitelistActions
): IDeviceWhitelistState => {
  switch (action.type) {
    case DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_REQUEST:
      return { ...state, loading: true };
    case DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_SUCCESS:
      return {
        ...state,
        loading: false,
        deviceWhitelist: action.payload.deviceWhitelist,
        totalCount: action.payload.totalCount,
        error: null
      };
    case DEVICE_WHITELIST_TYPES.FETCH_DEVICE_WHITELIST_FAILURE:
      return { ...state, loading: false, error: action.error };
    case DEVICE_WHITELIST_TYPES.CLEAR_DEVICE_WHITELIST:
      return { ...initialState };
    default:
      return state;
  }
};

export default deviceWhitelistReducer;
