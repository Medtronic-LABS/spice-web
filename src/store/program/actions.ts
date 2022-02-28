import * as PROGRAM_TYPES from './actionTypes';

import { IFetchProgramListRequest } from './types';

export const fetchGroupListRequest = ({
  failureCb
}: Omit<IFetchProgramListRequest, 'type'>): IFetchProgramListRequest => ({
  type: PROGRAM_TYPES.FETCH_PROGRAM_LIST_REQUEST,
  failureCb
});
