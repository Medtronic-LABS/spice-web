import { IMedicationState, MedicationActions } from './types';
import * as MEDICATION_TYPES from './actionTypes';

const initialState: IMedicationState = {
  loading: false,
  error: null,
  total: 0,
  list: []
};

const medicationReducer = (
  state = initialState,
  action: MedicationActions
): IMedicationState => {
  switch (action.type) {
    case MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_REQUEST:
      return {
        ...state,
        loading: true
      };
    case MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_SUCCESS:
      return {
        ...state,
        list: action.payload.list,
        total: action.payload.total,
        loading: false
      };
    case MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    default:
      return { ...state };
  }
};

export default medicationReducer;
