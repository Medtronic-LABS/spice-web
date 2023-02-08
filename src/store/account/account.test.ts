import { runSaga } from 'redux-saga';
import {
  createAccount,
  createAccountWorkflowRequest,
  deleteAccountWorkflowRequest,
  fetchAccountDetail,
  fetchClinicalWorkflows,
  updateAccountDetail,
  updateAccountWorkflowRequest
} from './sagas';
import * as accountService from '../../services/accountAPI';
import * as accountActions from './actions';
import MOCK_DATA_CONSTANTS from '../../tests/mockData/accountDataConstants';

const createAccountMockData = MOCK_DATA_CONSTANTS.CREATE_ACCOUNT_PAYLOAD;
const updateAccountMockData = MOCK_DATA_CONSTANTS.UPDATE_ACCOUNT_PAYLOAD;
const fetchAccountDetailRequestMockData = MOCK_DATA_CONSTANTS.FETCH_ACCOUNT_DETAIL_REQUEST_PAYLOAD;
const fetchAccountDetailResponseMockData = MOCK_DATA_CONSTANTS.FETCH_ACCOUNT_DETAIL_RESPONSE_PAYLOAD;
const accountWorkflowMockData = MOCK_DATA_CONSTANTS.ACCOUNT_WORLFOW_PAYLOAD;
const deleteAccountWorkflowMockData = MOCK_DATA_CONSTANTS.DELETE_ACCOUNT_WORLFOW_PAYLOAD;
const fetchClinicalWorkflowsRequestMockData = MOCK_DATA_CONSTANTS.FETCH_CLINICAL_WORKFLOWS_REQUEST_PAYLOAD;
const fetchClinicalWorkflowsResponseMockData = MOCK_DATA_CONSTANTS.FETCH_CLINICAL_WORKFLOWS_RESPONSE_PAYLOAD;

describe('Create Account in Region', () => {
  it('Creates an account and dispatches success', async () => {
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

  it('Fails to create an account and dispatches failure', async () => {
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
  it('Updates an account and dispatches success', async () => {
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

  it('Fails to update an account and dispatches failure', async () => {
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
  it('Fetches an account detail and dispatches success', async () => {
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

  it('Fails to fetch an account detail and dispatches failure', async () => {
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

describe('Create an Account Workflow', () => {
  it('Creates an account workflow and dispatches success', async () => {
    const createAccountWorkflowSpy = jest
      .spyOn(accountService, 'createAccountWorkflowModule')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccountWorkflowRequest,
      { data: accountWorkflowMockData, type: 'CREATE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(createAccountWorkflowSpy).toHaveBeenCalledWith(accountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.createAccountWorkflowModuleSuccess()]);
  });

  it('Fails to create an account workflow and dispatches failure', async () => {
    const error = new Error('Failed to create account workflow');
    const createAccountWorkflowSpy = jest
      .spyOn(accountService, 'createAccountWorkflowModule')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccountWorkflowRequest,
      { data: accountWorkflowMockData, type: 'CREATE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(createAccountWorkflowSpy).toHaveBeenCalledWith(accountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.createAccountWorkflowModuleFailure(error)]);
  });
});

describe('Update an Account Workflow', () => {
  it('Updates an account workflow and dispatches success', async () => {
    const updateAccountWorkflowSpy = jest
      .spyOn(accountService, 'updateAccountWorkflowModule')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountWorkflowRequest,
      { data: accountWorkflowMockData, type: 'UPDATE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(updateAccountWorkflowSpy).toHaveBeenCalledWith(accountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.updateAccountWorkflowModuleSuccess()]);
  });

  it('Fails to update an account workflow and dispatches failure', async () => {
    const error = new Error('Failed to update account workflow');
    const updateAccountWorkflowSpy = jest
      .spyOn(accountService, 'updateAccountWorkflowModule')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountWorkflowRequest,
      { data: accountWorkflowMockData, type: 'UPDATE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(updateAccountWorkflowSpy).toHaveBeenCalledWith(accountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.updateAccountWorkflowModuleFailure(error)]);
  });
});

describe('Delete an Account Workflow', () => {
  it('Removes an account workflow and dispatches success', async () => {
    const deleteAccountWorkflowSpy = jest
      .spyOn(accountService, 'deleteAccountWorkflowModule')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      deleteAccountWorkflowRequest,
      { data: deleteAccountWorkflowMockData, type: 'DELETE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(deleteAccountWorkflowSpy).toHaveBeenCalledWith(deleteAccountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.deleteAccountWorkflowModuleSuccess()]);
  });

  it('Fails to remove an account workflow and dispatches failure', async () => {
    const error = new Error('Failed to delete account workflow');
    const deleteAccountWorkflowSpy = jest
      .spyOn(accountService, 'deleteAccountWorkflowModule')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      deleteAccountWorkflowRequest,
      { data: deleteAccountWorkflowMockData, type: 'DELETE_ACCOUNT_WORKFLOW_MODULE_REQUEST' }
    );
    expect(deleteAccountWorkflowSpy).toHaveBeenCalledWith(deleteAccountWorkflowMockData);
    expect(dispatched).toEqual([accountActions.deleteAccountWorkflowModuleFailure(error)]);
  });
});

describe('Fetches Clinical Workflow List', () => {
  it('Fetches list of clinical workflows and dispatches success', async () => {
    const fetchClinicalWorkflowsSpy = jest
      .spyOn(accountService, 'fetchClinicalWorkflows')
      .mockImplementation(
        () => Promise.resolve({ data: { entityList: fetchClinicalWorkflowsResponseMockData, totalCount: 10 } }) as any
      );
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchClinicalWorkflows,
      { data: fetchClinicalWorkflowsRequestMockData, type: 'FETCH_CLINICAL_WORKFLOW_REQUEST' }
    );
    expect(fetchClinicalWorkflowsSpy).toHaveBeenCalledWith(fetchClinicalWorkflowsRequestMockData);
    expect(dispatched).toEqual([
      accountActions.fetchClinicalWorkflowSuccess({
        data: fetchClinicalWorkflowsResponseMockData,
        total: 10
      })
    ]);
  });

  it('Fails to fetch list of clinical workflows and dispatches failure', async () => {
    const error = new Error('Failed to fetch clinical workflows');
    const fetchClinicalWorkflowsSpy = jest
      .spyOn(accountService, 'fetchClinicalWorkflows')
      .mockImplementation(() => Promise.reject(error) as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchClinicalWorkflows,
      { data: fetchClinicalWorkflowsRequestMockData, type: 'FETCH_CLINICAL_WORKFLOW_REQUEST' }
    );
    expect(fetchClinicalWorkflowsSpy).toHaveBeenCalledWith(fetchClinicalWorkflowsRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchClinicalWorkflowFailure()]);
  });
});
