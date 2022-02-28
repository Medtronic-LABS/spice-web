import * as PROGRAM_ACTION_TYPES from './actionTypes';

import { ProgramActions, IProgramState } from './types';

const initialState: IProgramState = {
  loading: false,
  programList: [],
  error: null
};

const programReducer = (state: IProgramState = initialState, action: ProgramActions) => {
  switch (action.type) {
    case PROGRAM_ACTION_TYPES.FETCH_PROGRAM_LIST_REQUEST:
      return {
        ...state,
        loading: true
      };
    default:
      return state;
  }
};

export default programReducer;
