import { runSaga } from 'redux-saga';
import { createAccount, updateAccountDetail } from './sagas';
import * as accountService from '../../services/accountAPI';
import * as accountActions from './actions';
import MOCK_DATA_CONSTANTS from '../../tests/mockData/accountDataConstants';

const createAccountMockData = MOCK_DATA_CONSTANTS.CREATE_ACCOUNT_PAYLOAD;
const updateAccountMockData = MOCK_DATA_CONSTANTS.UPDATE_ACCOUNT_PAYLOAD;

describe('createAccount saga', () => {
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

describe('updateAccount saga', () => {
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
    const error = new Error('Failed to create account');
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
