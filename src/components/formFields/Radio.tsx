import styles from './Radio.module.scss';

interface IRadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  errorLabel: string;
  options: Array<{ value: string; label: string }>;
  input: { [key: string]: any };
  meta?: { [key: string]: any };
}

const Radio = ({ options, meta, input, errorLabel }: IRadioProps) => {
  return (
    <>
      {options.map((option: any) => (
        <label key={option.value} className={`d-inline-flex align-items-center ${styles.radioContainer}`}>
          <div className={`${styles.radioWrapper} me-dot5`}>
            <input
              {...input}
              type='radio'
              value={option.value}
              checked={option.value === input.value}
              onChange={(event) => input.onChange(event.target.value)}
            />
          </div>
          {option.label}
        </label>
      ))}
      {meta?.touched && meta.error && (
        <div className={styles.error}>
          {meta.error} {meta.error && errorLabel}
        </div>
      )}
    </>
  );
};

export default Radio;
