import React from 'react';
import Select from 'react-select';
import Async from 'react-select/async';

import InfoIcon from '../../assets/images/info-grey.svg';
import CustomTooltip from '../tooltip';
import styles from './SelectInput.module.scss';

export interface ISelectOption {
  label: string;
  value: string;
}

export interface ISelectFormOptions {
  label: string;
  key: string;
}

export interface IDefaultValueOption {
  name: string;
  id: string;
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
  loadInputOptions?: (value: string) => Promise<any>;
  appendPlus?: boolean;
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
  appendPlus = false,
  ...rest
}: ISelectBoxProps): React.ReactElement => {
  const getOptionLabel = (option: any) => {
    if (labelKey && nestedObject) {
      return option[labelKey[0]][labelKey[1]];
    } else if (labelKey && typeof labelKey === 'string') {
      return appendPlus ? `+${option[labelKey]}` : option[labelKey];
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

export const AsyncSelectInput = ({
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
  loadInputOptions,
  ...rest
}: ISelectBoxProps) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  const loadOptions = (inputValue: string, callback: any) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(async () => {
      let response = [];
      if (loadInputOptions && inputValue.length > 2) {
        response = await loadInputOptions(inputValue);
        callback(response);
      } else {
        callback([]);
      }
    }, 500);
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
      <label className='mb-dot5 fs-dot875 lh-1dot25 d-inline-flex'>
        {label}
        {required && <span className='input-asterisk'>*</span>}
        <CustomTooltip title='Type 3 characters to search'>
          <img src={InfoIcon} alt='Type 3 letters' className={styles.infoIcon} />
        </CustomTooltip>
      </label>
      <Async
        {...input}
        {...rest}
        className={`select-field ${error ? 'danger' : ''}`}
        classNamePrefix='select-field'
        placeholder={placeholder || ''}
        label={label}
        isClearable={true}
        onChange={handleChange}
        required={required}
        cacheOptions={false}
        loadOptions={loadOptions}
        defaultOptions={[]}
        isDisabled={disabled}
      />
      <div className={styles.error}>
        {error} {error && errorLabel}
      </div>
    </div>
  );
};
