import { IMedicationState, MedicationActions } from './types';
import * as MEDICATION_TYPES from './actionTypes';

const initialState: IMedicationState = {
  loading: false,
  error: null,
  total: 0,
  list: [],
  classifications: [],
  brands: [],
  dosage_forms: []
};

const medicationReducer = (state = initialState, action: MedicationActions): IMedicationState => {
  switch (action.type) {
    case MEDICATION_TYPES.FETCH_MEDICATIONS_LIST_REQUEST:
    case MEDICATION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS:
    case MEDICATION_TYPES.FETCH_MEDICATION_BRANDS:
    case MEDICATION_TYPES.FETCH_MEDICATION_DOSAGE_FORM:
    case MEDICATION_TYPES.CREATE_MEDICATION_REQUEST:
    case MEDICATION_TYPES.UPDATE_MEDICATION_REQUEST:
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
    case MEDICATION_TYPES.CREATE_MEDICATION_FAILURE:
    case MEDICATION_TYPES.UPDATE_MEDICATION_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.error
      };
    case MEDICATION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS_FAILURE:
    case MEDICATION_TYPES.FETCH_MEDICATION_BRANDS_FAILURE:
    case MEDICATION_TYPES.FETCH_MEDICATION_DOSAGE_FORM_FAILURE:
    case MEDICATION_TYPES.CREATE_MEDICATION_SUCCESS:
    case MEDICATION_TYPES.UPDATE_MEDICATION_SUCCESS:
      return {
        ...state,
        loading: false
      };
    case MEDICATION_TYPES.FETCH_MEDICATION_CLASSIFICATIONS_SUCCESS:
      return {
        ...state,
        classifications: action.payload.classifications,
        loading: false
      };
    case MEDICATION_TYPES.FETCH_MEDICATION_BRANDS_SUCCESS:
      return {
        ...state,
        brands: action.payload.brands,
        loading: false
      };
    case MEDICATION_TYPES.REMOVE_MEDICATION_BRANDS:
      return {
        ...state,
        brands: [],
        loading: false
      };
    case MEDICATION_TYPES.FETCH_MEDICATION_DOSAGE_FORM_SUCCESS:
      return {
        ...state,
        dosage_forms: action.payload.dosageForms,
        loading: false
      };
    default:
      return { ...state };
  }
};

export default medicationReducer;
