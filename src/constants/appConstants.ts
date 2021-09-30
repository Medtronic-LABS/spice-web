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
  LINK_EXPIRED: 'Link has expired',
  ACCOUNT_ALREADY_ACTIVATED: 'Your account has been already activated.',
  ALERT: 'Alert',
  PASSWORD_SET_SUCCESS: 'Password has been set successfully.',
  PASSWORD_SET_FAILED: 'Failed to set password. Please try again.',
  SUCCESS: 'Success',
  PASSWORD_RESET_EMAIL_SENT_MESSAGE: 'You will receive the email notification to reset the password if your account exists in our system.'
};

export default APPCONSTANTS;
