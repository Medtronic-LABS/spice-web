import * as WORKFLOW_TYPES from './actionTypes';

import { WorkflowActions, IWorkflowState, FormLogType } from './types';

const initialState: IWorkflowState = {
  screeningFormMeta: null,
  loading: false,
  loadingMeta: false
};

const formTypeToMetaMap: { [k in FormLogType]: 'screeningFormMeta' } = {
  screeninglog: 'screeningFormMeta'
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
        [formTypeToMetaMap[action.formType]]: action.payload
      };
    case WORKFLOW_TYPES.FETCH_FORM_META_FAILURE:
      return {
        ...state,
        loading: false
      };
    case WORKFLOW_TYPES.CLEAR_FORM_META:
      return {
        ...state,
        screeningFormMeta: null
      };
    default:
      return {
        ...state
      };
  }
};

export default workflowReducer;
