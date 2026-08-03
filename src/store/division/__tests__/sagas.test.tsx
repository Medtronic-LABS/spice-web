import { runSaga } from 'redux-saga';
import { all, takeLatest } from 'redux-saga/effects';
import divisionSaga, { fetchDivisionListSagaRequest } from '../sagas';
import * as divisionService from '../../../services/divisionAPI';
import * as divisionActions from '../actions';
import * as ACTION_TYPES from '../actionTypes';

describe('division sagas', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('dispatches success for division list', async () => {
    const fetchDivisionListSpy = jest.spyOn(divisionService, 'fetchDivisionList').mockResolvedValue({
      data: {
        entityList: [{ id: 1, name: 'V1' }],
        totalCount: 1
      }
    } as any);

    const dispatched: any[] = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action),
        getState: () => ({ user: { user: { tenantId: 10 } } })
      },
      fetchDivisionListSagaRequest,
      { type: ACTION_TYPES.FETCH_DIVISION_LIST_REQUEST, countryId: 1 } as any
    ).toPromise();

    expect(fetchDivisionListSpy).toHaveBeenCalledWith(1, 10);
    expect(dispatched).toEqual([
      divisionActions.fetchDivisionListSuccess({
        divisionList: [{ id: 1, name: 'V1' }],
        total: 1
      })
    ]);
  });

  it('watches FETCH_DIVISION_LIST_REQUEST', () => {
    const generator = divisionSaga();
    expect(generator.next().value).toEqual(
      all([takeLatest(ACTION_TYPES.FETCH_DIVISION_LIST_REQUEST, fetchDivisionListSagaRequest)])
    );
  });
});
