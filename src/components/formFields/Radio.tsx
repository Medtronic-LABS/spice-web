import styles from './Radio.module.scss';

interface IRadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const Radio = ({ label, ...input }: IRadioProps) => {
  return (
    <label
      className={`d-inline-flex align-items-center ${styles.radioContainer}`}
    >
      <div className={`${styles.radioWrapper} me-dot5`}>
        <input type='radio' {...input} />
      </div>
      {label}
    </label>
  );
};

export default Radio;
