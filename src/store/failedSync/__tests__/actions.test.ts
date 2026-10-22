import * as failedSyncActions from '../actions';
import * as ACTION_TYPES from '../actionTypes';

describe('failedSync actions', () => {
  it('creates a fetchFailedSyncListRequest action', () => {
    const payload = { sinceDays: 7, type: null, category: null, skip: 0, limit: 100 };
    const successCb = jest.fn();
    const failureCb = jest.fn();

    expect(failedSyncActions.fetchFailedSyncListRequest({ payload, successCb, failureCb })).toEqual({
      type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
      payload,
      successCb,
      failureCb
    });
  });

  it('creates a fetchFailedSyncListSuccess action', () => {
    const payload = { failedSyncList: [], totalCount: 0 };
    expect(failedSyncActions.fetchFailedSyncListSuccess(payload)).toEqual({
      type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_SUCCESS,
      payload
    });
  });

  it('creates a fetchFailedSyncListFailure action', () => {
    const error = new Error('failed');
    expect(failedSyncActions.fetchFailedSyncListFailure(error)).toEqual({
      type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_FAILURE,
      error
    });
  });

  it('creates a clearFailedSyncList action', () => {
    expect(failedSyncActions.clearFailedSyncList()).toEqual({
      type: ACTION_TYPES.CLEAR_FAILED_SYNC_LIST
    });
  });
});
