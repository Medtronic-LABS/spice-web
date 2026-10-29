import { runSaga } from 'redux-saga';
import { fetchFailedSyncListSaga } from '../sagas';
import * as offlineSyncService from '../../../services/offlineSyncAPI';
import * as failedSyncActions from '../actions';
import * as ACTION_TYPES from '../actionTypes';
import { AxiosResponse } from 'axios';

const payload = { sinceDays: 7, type: null, category: null, skip: 0, limit: 100 };

const mockFailedSyncRows = [{ id: 1, type: 'Household', status: 'Failed' }];

describe('failedSync sagas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchFailedSyncListSaga', () => {
    it('fetches the failed sync list and dispatches success', async () => {
      const successCb = jest.fn();
      const fetchSpy = jest.spyOn(offlineSyncService, 'fetchFailedSyncList').mockResolvedValue({
        data: { data: mockFailedSyncRows, totalCount: 1 }
      } as AxiosResponse);

      const dispatched: any[] = [];
      await runSaga(
        { dispatch: (action) => dispatched.push(action) },
        fetchFailedSyncListSaga,
        {
          type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
          payload,
          successCb,
          failureCb: undefined
        }
      ).toPromise();

      expect(fetchSpy).toHaveBeenCalledWith(payload);
      expect(successCb).toHaveBeenCalledWith({ failedSyncList: mockFailedSyncRows, totalCount: 1 });
      expect(dispatched).toEqual([
        failedSyncActions.fetchFailedSyncListSuccess({ failedSyncList: mockFailedSyncRows, totalCount: 1 })
      ]);
    });

    it('defaults to an empty list and zero total when the response carries neither', async () => {
      jest.spyOn(offlineSyncService, 'fetchFailedSyncList').mockResolvedValue({ data: {} } as AxiosResponse);

      const dispatched: any[] = [];
      await runSaga(
        { dispatch: (action) => dispatched.push(action) },
        fetchFailedSyncListSaga,
        {
          type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
          payload,
          successCb: undefined,
          failureCb: undefined
        }
      ).toPromise();

      expect(dispatched).toEqual([failedSyncActions.fetchFailedSyncListSuccess({ failedSyncList: [], totalCount: 0 })]);
    });

    it('reads the recovered endpoint when the recovered flag is set, without sending it as a param', async () => {
      const fetchRecoveredSpy = jest.spyOn(offlineSyncService, 'fetchRecoveredSyncList').mockResolvedValue({
        data: { data: mockFailedSyncRows, totalCount: 1 }
      } as AxiosResponse);
      const fetchFailedSpy = jest.spyOn(offlineSyncService, 'fetchFailedSyncList');

      const dispatched: any[] = [];
      await runSaga(
        { dispatch: (action) => dispatched.push(action) },
        fetchFailedSyncListSaga,
        {
          type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
          payload: { ...payload, recovered: true },
          successCb: undefined,
          failureCb: undefined
        }
      ).toPromise();

      // The flag only picks the endpoint - the backend has no such query param.
      expect(fetchRecoveredSpy).toHaveBeenCalledWith(payload);
      expect(fetchFailedSpy).not.toHaveBeenCalled();
      expect(dispatched).toEqual([
        failedSyncActions.fetchFailedSyncListSuccess({ failedSyncList: mockFailedSyncRows, totalCount: 1 })
      ]);
    });

    it('reads the failed endpoint when the recovered flag is off', async () => {
      const fetchFailedSpy = jest.spyOn(offlineSyncService, 'fetchFailedSyncList').mockResolvedValue({
        data: { data: mockFailedSyncRows, totalCount: 1 }
      } as AxiosResponse);
      const fetchRecoveredSpy = jest.spyOn(offlineSyncService, 'fetchRecoveredSyncList');

      await runSaga({ dispatch: () => undefined }, fetchFailedSyncListSaga, {
        type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
        payload: { ...payload, recovered: false },
        successCb: undefined,
        failureCb: undefined
      }).toPromise();

      expect(fetchFailedSpy).toHaveBeenCalledWith(payload);
      expect(fetchRecoveredSpy).not.toHaveBeenCalled();
    });

    it('dispatches failure and calls failureCb on error', async () => {
      const error = new Error('Fetch failed');
      const failureCb = jest.fn();
      jest.spyOn(offlineSyncService, 'fetchFailedSyncList').mockRejectedValue(error);

      const dispatched: any[] = [];
      await runSaga(
        { dispatch: (action) => dispatched.push(action) },
        fetchFailedSyncListSaga,
        {
          type: ACTION_TYPES.FETCH_FAILED_SYNC_LIST_REQUEST,
          payload,
          successCb: undefined,
          failureCb
        }
      ).toPromise();

      expect(failureCb).toHaveBeenCalledWith(error);
      expect(dispatched).toEqual([failedSyncActions.fetchFailedSyncListFailure(error)]);
    });
  });
});
