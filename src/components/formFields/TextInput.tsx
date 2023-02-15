import React from 'react';
import { convertToCaptilize } from '../../utils/validation';
import styles from './TextInput.module.scss';

interface ITextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  isShowLabel?: boolean;
  error?: string;
  errorLabel?: string;
  showLoader?: boolean;
  removeErrorContainer?: boolean;
  capitalize?: boolean;
}

const TextInput = ({
  label = '',
  isShowLabel = true,
  error = '',
  errorLabel = '',
  required = true,
  showLoader = false,
  removeErrorContainer = false,
  capitalize = false,
  ...props
}: ITextInputProps) => {
  return (
    <div className={`${styles.textInput} ${error ? styles.danger : ''}`}>
      {isShowLabel && (
        <>
          <label htmlFor={props.name}>
            {label}
            {required && <span className='input-asterisk'>*</span>}
          </label>
          <br />
        </>
      )}
      <input
        onKeyUp={(event: any) => {
          if (capitalize) {
            const start = event.target.selectionStart;
            const end = event.target.selectionEnd;
            event.target.value = convertToCaptilize(event.target.value);
            event.target.setSelectionRange(start, end);
          }
        }}
        className='input'
        {...props}
        autoComplete='off'
      />
      {showLoader && (
        <div className={styles.iconContainer}>
          <em className={styles.loader} />
        </div>
      )}
      {!removeErrorContainer && (
        <div className={styles.error}>
          {error} {error && errorLabel}
        </div>
      )}
    </div>
  );
};

export default TextInput;
