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
  }
};

export default MOCK_DATA_CONSTANTS;
