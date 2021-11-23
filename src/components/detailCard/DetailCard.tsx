import React from 'react';

import IconButton from '../button/IconButton';
import Searchbar from '../searchbar/Searchbar';
import styles from './DetailCard.module.scss';

interface IDetailCardProps {
  header: string;
  buttonLabel?: string;
  isEdit?: boolean;
  children: React.ReactElement;
  onSearch?: (searchStr: string) => void;
  isSearch?: boolean;
  onButtonClick?: () => void;
  className?: string;
}

/**
 * The component for card detail with searchbar and button.
 * @param param
 * @returns React.ReactElement
 */
const DetailCard = ({
  header,
  buttonLabel,
  isEdit,
  children,
  onSearch,
  isSearch = false,
  onButtonClick,
  className = ''
}: IDetailCardProps): React.ReactElement => {
  return (
    <div className={`card ${styles.detail} ${className}`}>
      <div className={`card-header bg-transparent ${styles.header}`}>
        <span className={styles.headerLabel}>{header}</span>
        <div className='d-flex'>
          {isSearch && onSearch && (
            <div className={`${buttonLabel && onButtonClick ? 'me-1' : ''}`}>
              <Searchbar onSearch={onSearch} />
            </div>
          )}
          {buttonLabel && onButtonClick ? (
            <IconButton label={buttonLabel} isEdit={isEdit} handleClick={onButtonClick} />
          ) : null}
        </div>
      </div>
      <div className='card-body p-0'>{children}</div>
    </div>
  );
};

export default DetailCard;
