const APPCONSTANTS = {
  HASH_ALGORITM: 'sha512',
  AUTHTOKEN: 'at',
  USERNAME: 'un',
  PASSWORD: 'pw',
  REMEMBER_ME: 'rm',
  ENCRYPTION: {
    ALGM: 'aes-256-gcm',
    IV: 'ncd@123',
    SALT: 'ncd@123',
    ITERATION: 2048,
    KEYLEN: 32,
    DIGEST: 'sha512'
  },
  IS_SIDEMENU_COLLAPSED: 'isSmCollapsed',
  REGIONS_PER_PAGE: 10,
  LINK_EXPIRED: 'Link has expired',
  ACCOUNT_ALREADY_ACTIVATED: 'Your account has been already activated.',
  ALERT: 'Alert',
  PASSWORD_SET_SUCCESS: 'Password has been set successfully.',
  PASSWORD_SET_FAILED: 'Failed to set password. Please try again.',
  SUCCESS: 'Success',
  PASSWORD_RESET_EMAIL_SENT_MESSAGE:
    'You will receive the email notification to reset the password if your account exists in our system.',
  OOPS: 'Oops',
  REGION_CREATION_SUCCESS: 'Region created successfully.',
  REGION_FETCH_ERROR: 'Unable to load regions. Please try after sometime.',
  NETWORK_ERROR: 'Network Error',
  LOGIN_FAILED: 'Login failed',
  CONNECTION_LOST:
    'There is an issue with the connection. Please try after sometime.',
  PASSWORD_RULE:
    'Password must contain 6 or more characters, including uppercase, lowercase and number characters.',
  ENTER_PASSWORD: 'Please enter new password.',
  ENTER_CONFIRM_PASSWORD: 'Please enter confirm password.',
  PASSWORD_SHOULD_NOT_MATCH_ACC_NAME: `New password should not match the user's account name.`,
  COMMON_PASSWORDS_ARE_NOT_ALLOWED: 'Common passwords are not allowed.',
  CONFIRM_PASSWORD_SHOULD_MATCH:
    'Confirm new password should be match with new password.',
  REGION_DETAIL_FETCH_ERROR: 'Unable to load region summary. Please try after sometime.',
  NO_RECORDS_FOUND: 'No records found',
  SEARCH_USER_ERROR: 'Unable to search the admin. Please try after sometime.'
};

export default APPCONSTANTS;
