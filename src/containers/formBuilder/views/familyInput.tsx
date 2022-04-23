import Select from 'react-select';
import styles from '../FormBuilder.module.scss';

const FamilyInput = ({ options, label, value, disabled, onChange }: any) => {
  return (
    <>
      {label && <label className={styles.label}>{label}</label>}
      <Select options={options} defaultValue={value} isDisabled={disabled} onChange={onChange} className='fs-0dot875' />
    </>
  );
};

export default FamilyInput;
