import {
  failedSyncListSelector,
  failedSyncLoadingSelector,
  failedSyncTotalCountSelector,
  failedSyncErrorSelector
} from '../selectors';
import { initialState as mainInitialState } from '../reducer';

const initialState: any = {
  failedSync: mainInitialState
};

test('failedSyncListSelector should return failedSyncList from state', () => {
  expect(failedSyncListSelector(initialState)).toEqual(initialState.failedSync.failedSyncList);
});

test('failedSyncListSelector should return updated list when state changes', () => {
  const stateWithList = {
    failedSync: { ...mainInitialState, failedSyncList: [{ id: 1, type: 'Household' }] }
  };
  expect(failedSyncListSelector(stateWithList)).toHaveLength(1);
});

test('failedSyncLoadingSelector should return loading from state', () => {
  expect(failedSyncLoadingSelector(initialState)).toEqual(initialState.failedSync.loading);
});

test('failedSyncLoadingSelector should return true when loading', () => {
  const loadingState = { failedSync: { ...mainInitialState, loading: true } };
  expect(failedSyncLoadingSelector(loadingState)).toBe(true);
});

test('failedSyncTotalCountSelector should return totalCount from state', () => {
  expect(failedSyncTotalCountSelector(initialState)).toEqual(initialState.failedSync.totalCount);
});

test('failedSyncErrorSelector should return error from state', () => {
  const error = new Error('Test error');
  const errorState = { failedSync: { ...mainInitialState, error } };
  expect(failedSyncErrorSelector(errorState)).toBe(error);
});
