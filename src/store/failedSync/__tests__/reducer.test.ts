import failedSyncReducer, { initialState } from '../reducer';
import * as FAILED_SYNC_TYPES from '../actionTypes';

describe('failedSyncReducer', () => {
  it('should return initial state for unknown action', () => {
    const action = { type: 'UNKNOWN_ACTION' };
    expect(failedSyncReducer(undefined, action as any)).toEqual(initialState);
  });

  it('should set loading to true for FETCH_FAILED_SYNC_LIST_REQUEST', () => {
    const state = failedSyncReducer(initialState, {
      type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
      payload: {}
    } as any);
    expect(state.loading).toBe(true);
  });

  it('should handle FETCH_FAILED_SYNC_LIST_SUCCESS', () => {
    const failedSyncList = [{ id: 1, type: 'Household' }] as any;
    const action = {
      type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_SUCCESS,
      payload: { failedSyncList, totalCount: 1 }
    };
    const state = failedSyncReducer({ ...initialState, loading: true }, action as any);
    expect(state.loading).toBe(false);
    expect(state.failedSyncList).toEqual(failedSyncList);
    expect(state.totalCount).toBe(1);
    expect(state.error).toBeNull();
  });

  it('should handle FETCH_FAILED_SYNC_LIST_FAILURE', () => {
    const error = new Error('Fetch failed');
    const action = { type: FAILED_SYNC_TYPES.FETCH_FAILED_SYNC_LIST_FAILURE, error };
    const state = failedSyncReducer({ ...initialState, loading: true }, action as any);
    expect(state.loading).toBe(false);
    expect(state.error).toBe(error);
  });

  it('should handle CLEAR_FAILED_SYNC_LIST', () => {
    const stateWithData = {
      ...initialState,
      failedSyncList: [{ id: 1, type: 'Household' }] as any[],
      totalCount: 1
    };
    const action = { type: FAILED_SYNC_TYPES.CLEAR_FAILED_SYNC_LIST };
    const state = failedSyncReducer(stateWithData as any, action as any);
    expect(state).toEqual(initialState);
  });
});
