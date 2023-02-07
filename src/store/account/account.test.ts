import { runSaga } from 'redux-saga';
import { createAccount, fetchAccountDetail, updateAccountDetail } from './sagas';
import * as accountService from '../../services/accountAPI';
import * as accountActions from './actions';
import MOCK_DATA_CONSTANTS from '../../tests/mockData/accountDataConstants';

const createAccountMockData = MOCK_DATA_CONSTANTS.CREATE_ACCOUNT_PAYLOAD;
const updateAccountMockData = MOCK_DATA_CONSTANTS.UPDATE_ACCOUNT_PAYLOAD;
const fetchAccountDetailRequestMockData = MOCK_DATA_CONSTANTS.FETCH_ACCOUNT_DETAIL_REQUEST_PAYLOAD;
const fetchAccountDetailResponseMockData = MOCK_DATA_CONSTANTS.FETCH_ACCOUNT_DETAIL_RESPONSE_PAYLOAD;

describe('Create Account in Region', () => {
  it('creates an account and dispatches success', async () => {
    const createAccountSpy = jest.spyOn(accountService, 'createAccount').mockImplementation(() => Promise.resolve());
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccount,
      { data: createAccountMockData, type: 'CREATE_ACCOUNT_REQUEST' }
    );
    expect(createAccountSpy).toHaveBeenCalledWith(createAccountMockData);
    expect(dispatched).toEqual([accountActions.createAccountSuccess()]);
  });

  it('fails to create an account and dispatches failure', async () => {
    const error = new Error('Failed to create account');
    const createAccountSpy = jest
      .spyOn(accountService, 'createAccount')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccount,
      { data: createAccountMockData, type: 'CREATE_ACCOUNT_REQUEST' }
    );
    expect(createAccountSpy).toHaveBeenCalledWith(createAccountMockData);
    expect(dispatched).toEqual([accountActions.createAccountFailure(error)]);
  });
});

describe('Update an Account Detail', () => {
  it('updates an account and dispatches success', async () => {
    const updateAccountSpy = jest.spyOn(accountService, 'updateAccount').mockImplementation(() => Promise.resolve());
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountDetail,
      { data: updateAccountMockData, type: 'UPDATE_ACCOUNT_DETAIL_REQUEST' }
    );
    expect(updateAccountSpy).toHaveBeenCalledWith(updateAccountMockData);
    expect(dispatched).toEqual([accountActions.updateAccountDetailSuccess(updateAccountMockData)]);
  });

  it('fails to update an account and dispatches failure', async () => {
    const error = new Error('Failed to update account');
    const updateAccountSpy = jest
      .spyOn(accountService, 'updateAccount')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountDetail,
      { data: updateAccountMockData, type: 'UPDATE_ACCOUNT_DETAIL_REQUEST' }
    );
    expect(updateAccountSpy).toHaveBeenCalledWith(updateAccountMockData);
    expect(dispatched).toEqual([accountActions.updateAccountDetailFail(error)]);
  });
});

describe('Fetch Account Detail', () => {
  it('fetch an account detail and dispatches success', async () => {
    const fetchAccountDetailSpy = jest.spyOn(accountService, 'fetchAccountDetails').mockImplementation(() => {
      return Promise.resolve({ data: { entity: fetchAccountDetailResponseMockData } }) as any;
    });
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountDetail,
      { payload: fetchAccountDetailRequestMockData, type: 'FETCH_ACCOUNT_DETAIL_REQUEST' }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(fetchAccountDetailRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountDetailSuccess(fetchAccountDetailResponseMockData)]);
  });

  it('fails to fetch an account detail and dispatches failure', async () => {
    const error = new Error('Failed to fetch account detail');
    const fetchAccountDetailSpy = jest
      .spyOn(accountService, 'fetchAccountDetails')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountDetail,
      { payload: fetchAccountDetailRequestMockData, type: 'FETCH_ACCOUNT_DETAIL_REQUEST' }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(fetchAccountDetailRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountDetailFail(error)]);
  });
});
