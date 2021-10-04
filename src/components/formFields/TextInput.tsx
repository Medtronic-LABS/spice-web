import React from 'react';
import styles from './TextInput.module.scss';

interface ITextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  errorLabel?: string;
}

const TextInput = ({
  label,
  error = '',
  errorLabel = '',
  ...props
}: ITextInputProps) => {
  return (
    <div className={`${styles.textInput} ${error ? styles.danger : ''}`}>
      <label htmlFor={props.name}>{label}</label>
      <br />
      <input {...props} />
      <div className={styles.error}>
        {error} {error && errorLabel}
      </div>
    </div>
  );
};

export default TextInput;
