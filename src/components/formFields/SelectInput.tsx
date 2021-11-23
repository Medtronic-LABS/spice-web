import React from 'react';
import Select from 'react-select';

import styles from './SelectInput.module.scss';

export interface ISelectOption {
  label: string;
  value: string;
}

interface ISelectBoxProps {
  label: string;
  placeholder?: string;
  error?: string;
  errorLabel?: string;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onChange?: (e: any) => void;
  value?: { value: string; label: string };
  options: any;
  loadingOptions?: boolean;
  nestedObject?: boolean;
  labelKey?: string | string[];
  valueKey?: string | string[];
  required?: boolean;
  disabled?: boolean;
  input: any;
}

/**
 * Standard select input component for forms
 * wrapped around react-select
 * @param param0
 * @returns {React.ReactElement}
 */
const SelectInput = ({
  label,
  onFocus,
  onBlur,
  onChange,
  placeholder,
  error = '',
  errorLabel = '',
  options,
  loadingOptions,
  valueKey,
  nestedObject,
  labelKey,
  required = true,
  input,
  disabled = false,
  ...rest
}: ISelectBoxProps): React.ReactElement => {
  const getOptionLabel = (option: any) => {
    if (labelKey && nestedObject) {
      return option[labelKey[0]][labelKey[1]];
    } else if (labelKey && typeof labelKey === 'string') {
      return option[labelKey];
    } else {
      return option.label;
    }
  };

  const getOptionValue = (option: any) => {
    if (valueKey && nestedObject) {
      return option[valueKey[0]][valueKey[1]];
    } else if (valueKey && typeof valueKey === 'string') {
      return option[valueKey];
    } else {
      return option.value;
    }
  };

  const handleChange = (value: any) => {
    if (input) {
      input.onChange(value);
    }
    if (onChange) {
      onChange(value);
    }
  };

  return (
    <div className={`d-flex flex-column ${styles.selectInputContainer}`}>
      <label className='mb-dot5 fs-dot875 lh-1dot25'>
        {label}
        {required && <span className='input-asterisk'>*</span>}
      </label>
      <Select
        {...rest}
        {...input}
        options={options}
        className={`select-field ${error ? 'danger' : ''}`}
        classNamePrefix='select-field'
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={handleChange}
        placeholder={placeholder || ''}
        openMenuOnFocus={true}
        isLoading={loadingOptions}
        menuPlacement='auto'
        getOptionLabel={getOptionLabel}
        getOptionValue={getOptionValue}
        isDisabled={disabled}
      />
      <div className={styles.error}>
        {error} {error && errorLabel}
      </div>
    </div>
  );
};

export default SelectInput;
