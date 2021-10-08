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
  options: ISelectOption[];
  loadingOptions?: boolean;
}

/**
 * Standard select input component for forms
 * wrapped around react-select
 * @param param0
 * @returns {React.ReactElement}
 */
const SelectInput = ({
  label,
  value,
  onFocus,
  onBlur,
  onChange,
  error = '',
  errorLabel = '',
  options,
  loadingOptions
}: ISelectBoxProps): React.ReactElement => {
  return (
    <div className={`d-flex flex-column ${styles.selectInputContainer}`}>
      <label className='mb-dot5 fs-dot875 lh-1dot25'>{label}</label>
      <Select
        options={options}
        className={`select-field ${error ? 'danger' : ''}`}
        classNamePrefix='select-field'
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(val) => onChange?.({ target: { value: val } })}
        value={value}
        openMenuOnFocus={true}
        isLoading={loadingOptions}
        menuPlacement='auto'
      />
      <div className={styles.error}>
        {error} {error && errorLabel}
      </div>
    </div>
  );
};

export default SelectInput;
