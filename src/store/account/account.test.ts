import { runSaga } from 'redux-saga';
import {
  createAccount,
  createAccountAdminInfo,
  createAccountWorkflowRequest,
  deleteAccountWorkflowRequest,
  fetchAccountAdmins,
  fetchAccountDetail,
  fetchClinicalWorkflows,
  removeAccountAdmin,
  updateAccountAdminInfo,
  updateAccountDetail,
  updateAccountWorkflowRequest
} from './sagas';
import * as accountService from '../../services/accountAPI';
import * as accountActions from './actions';
import MOCK_DATA_CONSTANTS from '../../tests/mockData/accountDataConstants';
import * as ACCOUNT_TYPES from './actionTypes';

const createAccountMockData = MOCK_DATA_CONSTANTS.CREATE_ACCOUNT_PAYLOAD;
const updateAccountMockData = MOCK_DATA_CONSTANTS.UPDATE_ACCOUNT_PAYLOAD;
const accountAdminMockData = MOCK_DATA_CONSTANTS.ACCOUNT_ADMIN;
const defaultRequestMockData = MOCK_DATA_CONSTANTS.DEFAULT_REQUEST_PAYLOAD;
const accountAdminListRequestMockData = MOCK_DATA_CONSTANTS.ACCOUNT_ADMIN_LIST_REQUEST_PAYLOAD;
const searchAccountAdminRequestMockData = MOCK_DATA_CONSTANTS.SEARCH_ACCOUNT_ADMIN_REQUEST_PAYLOAD;
const accountDetailResponseMockData = MOCK_DATA_CONSTANTS.ACCOUNT_DETAIL_RESPONSE_PAYLOAD;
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
      { data: createAccountMockData, type: ACCOUNT_TYPES.CREATE_ACCOUNT_REQUEST }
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
      { data: createAccountMockData, type: ACCOUNT_TYPES.CREATE_ACCOUNT_REQUEST }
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
      { data: updateAccountMockData, type: ACCOUNT_TYPES.UPDATE_ACCOUNT_DETAIL_REQUEST }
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
      { data: updateAccountMockData, type: ACCOUNT_TYPES.UPDATE_ACCOUNT_DETAIL_REQUEST }
    );
    expect(updateAccountSpy).toHaveBeenCalledWith(updateAccountMockData);
    expect(dispatched).toEqual([accountActions.updateAccountDetailFail(error)]);
  });
});

describe('Fetch Account Detail', () => {
  it('Fetches an account detail and dispatches success', async () => {
    const fetchAccountDetailSpy = jest.spyOn(accountService, 'fetchAccountDetails').mockImplementation(() => {
      return Promise.resolve({ data: { entity: accountDetailResponseMockData } }) as any;
    });
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountDetail,
      { payload: defaultRequestMockData, type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(defaultRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountDetailSuccess(accountDetailResponseMockData as any)]);
  });

  it('Search for account admins in account detail and dispatches success', async () => {
    const fetchAccountDetailSpy = jest.spyOn(accountService, 'fetchAccountAdmins').mockImplementation(() => {
      return Promise.resolve({ data: { entityList: accountDetailResponseMockData.users } }) as any;
    });
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountDetail,
      {
        payload: searchAccountAdminRequestMockData as any,
        type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST
      }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(searchAccountAdminRequestMockData);
    expect(dispatched).toEqual([accountActions.searchUserSuccess(accountDetailResponseMockData.users as any)]);
  });

  it('Search for account admins in account detail and dispatches failure', async () => {
    const error = new Error('Failed to search account detail');
    const fetchAccountDetailSpy = jest.spyOn(accountService, 'fetchAccountAdmins').mockImplementation(() => {
      return Promise.reject(error) as any;
    });
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountDetail,
      {
        payload: searchAccountAdminRequestMockData as any,
        type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST
      }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(searchAccountAdminRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountDetailFail(error)]);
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
      { payload: defaultRequestMockData, type: ACCOUNT_TYPES.FETCH_ACCOUNT_DETAIL_REQUEST }
    );
    expect(fetchAccountDetailSpy).toHaveBeenCalledWith(defaultRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountDetailFail(error)]);
  });
});

describe('Create an Account Admin', () => {
  it('Creates an account admin and dispatches success', async () => {
    const createAccountAdminSpy = jest
      .spyOn(accountService, 'createAccountAdmin')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccountAdminInfo,
      { data: accountAdminMockData, type: ACCOUNT_TYPES.CREATE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(createAccountAdminSpy).toHaveBeenCalledWith(accountAdminMockData);
    expect(dispatched).toEqual([accountActions.createAccountAdminSuccess()]);
  });

  it('Fails to create an account admin and dispatches failure', async () => {
    const error = new Error('Failed to create account admin');
    const createAccountAdminSpy = jest
      .spyOn(accountService, 'createAccountAdmin')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      createAccountAdminInfo,
      { data: accountAdminMockData, type: ACCOUNT_TYPES.CREATE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(createAccountAdminSpy).toHaveBeenCalledWith(accountAdminMockData);
    expect(dispatched).toEqual([accountActions.createAccountAdminFail(error)]);
  });
});

describe('Update an Account Admin', () => {
  it('Updates an account admin and dispatches success', async () => {
    const updateAccountAdminSpy = jest
      .spyOn(accountService, 'updateAccountAdmin')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountAdminInfo,
      { data: accountAdminMockData, type: ACCOUNT_TYPES.UPDATE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(updateAccountAdminSpy).toHaveBeenCalledWith(accountAdminMockData);
    expect(dispatched).toEqual([accountActions.updateAccountAdminSuccess()]);
  });

  it('Fails to update account admin and dispatches failure', async () => {
    const error = new Error('Failed to update account admin');
    const updateAccountAdminSpy = jest
      .spyOn(accountService, 'updateAccountAdmin')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      updateAccountAdminInfo,
      { data: accountAdminMockData, type: ACCOUNT_TYPES.UPDATE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(updateAccountAdminSpy).toHaveBeenCalledWith(accountAdminMockData);
    expect(dispatched).toEqual([accountActions.updateAccountAdminFail(error)]);
  });
});

describe('Remove an Account Admin', () => {
  it('Remove an account admin and dispatches success', async () => {
    const updateAccountAdminSpy = jest
      .spyOn(accountService, 'deleteAccountAdmin')
      .mockImplementation(() => Promise.resolve() as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      removeAccountAdmin,
      { data: defaultRequestMockData, type: ACCOUNT_TYPES.DELETE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(updateAccountAdminSpy).toHaveBeenCalledWith(defaultRequestMockData);
    expect(dispatched).toEqual([accountActions.deleteAccountAdminSuccess()]);
  });

  it('Fails to update account admin and dispatches failure', async () => {
    const error = new Error('Failed to update account admin');
    const updateAccountAdminSpy = jest
      .spyOn(accountService, 'deleteAccountAdmin')
      .mockImplementation(() => Promise.reject(error));
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      removeAccountAdmin,
      { data: defaultRequestMockData, type: ACCOUNT_TYPES.DELETE_ACCOUNT_ADMIN_REQUEST }
    );
    expect(updateAccountAdminSpy).toHaveBeenCalledWith(defaultRequestMockData);
    expect(dispatched).toEqual([accountActions.deleteAccountAdminFail(error)]);
  });
});

describe('Fetches Account Admin List', () => {
  it('Fetches list of Account admins and dispatches success', async () => {
    const fetchClinicalWorkflowsSpy = jest
      .spyOn(accountService, 'fetchAccountAdmins')
      .mockImplementation(
        () => Promise.resolve({ data: { entityList: accountDetailResponseMockData.users, totalCount: 10 } }) as any
      );
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountAdmins,
      { data: accountAdminListRequestMockData, type: ACCOUNT_TYPES.FETCH_ACCOUNT_ADMIN_REQUEST }
    );
    expect(fetchClinicalWorkflowsSpy).toHaveBeenCalledWith(accountAdminListRequestMockData);
    expect(dispatched).toEqual([
      accountActions.fetchAccountAdminsSuccess({ admins: accountDetailResponseMockData.users, total: 10 })
    ]);
  });

  it('Fetch list account admins and dispatches failure', async () => {
    const error = new Error('Failed to fetch account admins');
    const fetchClinicalWorkflowsSpy = jest
      .spyOn(accountService, 'fetchAccountAdmins')
      .mockImplementation(() => Promise.reject(error) as any);
    const dispatched: any = [];
    await runSaga(
      {
        dispatch: (action) => dispatched.push(action)
      },
      fetchAccountAdmins,
      { data: accountAdminListRequestMockData, type: ACCOUNT_TYPES.FETCH_ACCOUNT_ADMIN_REQUEST }
    );
    expect(fetchClinicalWorkflowsSpy).toHaveBeenCalledWith(accountAdminListRequestMockData);
    expect(dispatched).toEqual([accountActions.fetchAccountAdminsFailure(error)]);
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
