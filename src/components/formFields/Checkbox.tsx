import React, { useCallback, useRef } from 'react';
import styles from './Checkbox.module.scss';

interface ICheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  switchCheckbox?: boolean;
}

const Checkbox = ({ label, switchCheckbox, ...inputProps }: ICheckboxProps) => {
  const checkboxRef = useRef<HTMLInputElement>(null);
  const onKeyPress = useCallback((e: React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Enter') {
      checkboxRef.current?.click();
    }
  }, []);

  return (
    <label
      className={`d-inline-flex align-items-center ${styles.checkboxLabel} ${
        switchCheckbox && 'pt-1dot75 pb-1dot5 h-100'
      }`}
    >
      <div className={`${switchCheckbox && 'd-inline-flex align-items-center'}`}>
        <div className={switchCheckbox ? 'form-check form-switch' : styles.checkboxWrapper}>
          <input
            type='checkbox'
            name={inputProps.name || label}
            {...inputProps}
            className={switchCheckbox ? `form-check-input` : styles.checkbox}
            ref={checkboxRef}
            onKeyPress={onKeyPress}
          />
        </div>
        {<span>{label}</span>}
      </div>
    </label>
  );
};

export default Checkbox;
