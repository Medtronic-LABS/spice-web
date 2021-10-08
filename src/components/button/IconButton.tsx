import React from 'react';
import EditIcon from '../../assets/images/edit.svg';
import PlusIcon from '../../assets/images/plus.svg';
import styles from './IconButton.module.scss';

/**
 * A compoent for button with icon
 * @param param
 * @returns React.ReactElement
 */
const IconButton = (
  { label, isEdit }: { label: string, isEdit?: boolean }
): React.ReactElement => {
  return (
    <button className={`btn primary-btn ${styles.iconButton}`}>
      {isEdit ? <img src={EditIcon} className={styles.btnImg} alt='edit-icon' />
        : <img src={PlusIcon} className={styles.btnImg} alt='plus-icon' />}
      <span className={styles.btnLabel}>{label}</span>
    </button>
  );
};

export default IconButton;

