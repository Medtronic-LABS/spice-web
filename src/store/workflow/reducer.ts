import * as WORKFLOW_TYPES from './actionTypes';

import { WorkflowActions, IWorkflowState } from './types';

const initialState: IWorkflowState = {
  formMeta: null,
  loading: false,
  loadingMeta: false
};

const workflowReducer = (state = initialState, action: WorkflowActions): IWorkflowState => {
  switch (action.type) {
    case WORKFLOW_TYPES.FETCH_FORM_META_REQUEST:
      return {
        ...state,
        loading: true
      };
    case WORKFLOW_TYPES.FETCH_FORM_META_SUCCESS:
      return {
        ...state,
        loading: false,
        formMeta: action.payload
      };
    case WORKFLOW_TYPES.FETCH_FORM_META_FAILURE:
      return {
        ...state,
        loading: false
      };
    case WORKFLOW_TYPES.CLEAR_FORM_META:
      return {
        ...state,
        formMeta: null
      };
    default:
      return {
        ...state
      };
  }
};

export default workflowReducer;
