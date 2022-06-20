import React from 'react';
import EditIcon from '../../assets/images/edit.svg';
import PlusIcon from '../../assets/images/plus.svg';
import styles from './IconButton.module.scss';

interface IProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  isEdit?: boolean;
  handleClick: () => void;
}

/**
 * A compoent for button with icon
 * @param param
 * @returns React.ReactElement
 */
const IconButton = ({
  label,
  disabled = false,
  isEdit,
  type = 'button',
  handleClick,
  ...props
}: IProps): React.ReactElement => {
  return (
    <button type={type} disabled={disabled} className={`btn primary-btn ${styles.iconButton}`} onClick={handleClick}>
      {isEdit ? (
        <img src={EditIcon} className={styles.btnImg} alt='edit-icon' />
      ) : (
        <img src={PlusIcon} className={styles.btnImg} alt='plus-icon' />
      )}
      <span className={styles.btnLabel}>{label}</span>
    </button>
  );
};

export default IconButton;
