const MOCK_DATA_CONSTANTS = {
  CREATE_ACCOUNT_PAYLOAD: {
    name: 'Account Test',
    maxNoOfUsers: 100,
    clinicalWorkflow: [2, 4],
    customizedWorkflow: [],
    countryId: 3,
    parentOrganizationId: 290,
    tenantId: 290,
    users: [
      {
        email: 'testaccount@admin.com',
        firstName: 'TestAccount',
        lastName: 'Admin',
        phoneNumber: '9876543234',
        gender: 'Male',
        username: 'testaccount@admin.com',
        country: '3',
        timezone: {
          id: 2
        }
      }
    ]
  },

  UPDATE_ACCOUNT_PAYLOAD: {
    id: '1',
    name: 'Account Dummy',
    maxNoOfUsers: '100',
    tenantId: '4'
  },

  FETCH_ACCOUNT_DETAIL_REQUEST_PAYLOAD: {
    tenantId: 1,
    id: 1
  },
  FETCH_ACCOUNT_DETAIL_RESPONSE_PAYLOAD: {
    id: '1',
    name: 'Novo Kenya',
    maxNoOfUsers: '100',
    tenantId: '2',
    users: [
      {
        id: '4946',
        username: 'novoaccountadmin@spice.mdt',
        email: 'novoaccountadmin@spice.mdt',
        firstName: 'Novo',
        lastName: 'Novo',
        gender: 'Male',
        countryCode: '254',
        phoneNumber: '7272728323',
        timezone: '',
        country: {
          id: '4',
          countryCode: '254'
        }
      }
    ]
  }
};

export default MOCK_DATA_CONSTANTS;
