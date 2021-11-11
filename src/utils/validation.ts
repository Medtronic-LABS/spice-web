export const isEmpty = (value: string | undefined | null) =>
  value === undefined || value === null || value === '' || value.length === 0;

/**
 * To check whether the value is falsy or truthy.
 * @param {string} value
 * @returns {string}
 */
export function required(value: string) {
  if (value && typeof value === 'string') {
    value = value.trim();
  }
  if (isEmpty(value)) {
    return 'Please enter ';
  }
}

/**
 * To check whether email is valid or not
 * @param email email string
 */
export function validateEmail(email: string) {
  if (!email) {
    return '';
  }
  const regex =
    /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;
  return regex.test(email) ? '' : 'Please enter a valid ';
}

export function validatePassword(password: string) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,64}$/;
  return regex.test(password) ? '' : 'Please enter a valid password.';
}

/**
 * Validates the maxixmum length of characters to enter.
 * @param max Text to verify maximum length
 */
export function maxLength(max: number) {
  return (value: string) => {
    if (value && value.length > max) {
      return 'Please enter a valid';
    }
  };
}

/**
 * Composes all the validators into single function
 * @param validators
 * @returns
 */
export function composeValidators(...validators: any) {
  return (value: string, allValues: object) =>
    validators.reduce((error: string, validator: any) => error || validator(value, allValues), undefined);
}

/**
 * Removes all characters except numerics in the given string
 * @param value
 * @returns {string}
 */
export function convertToNumber(value: string): string {
  if (value) {
    value = value.replace(/[^\d]/g, '');
    return value;
  } else {
    return value;
  }
}

/**
 * Converts the first character into uppercase
 * @param {string} value Text to convert uppercase
 */
export function convertToCaptilize(value: string) {
  return value && value.trim() ? value.charAt(0).toUpperCase() + value.slice(1) : '';
}

/**
 * To check value contains only character
 * @param value input value
 */
export function validateText(value: string) {
  const regex = /^[a-zA-Z ]+$/;
  return regex.test(value) ? '' : 'Please enter a valid ';
}

/**
 * Validates the minimum length of characters to enter.
 * @param min Text to verify minimum length
 */
export function minLength(min: number) {
  return (value: any) => {
    if (value && value.length < min) {
      return 'Please enter a valid';
    }
  };
}
