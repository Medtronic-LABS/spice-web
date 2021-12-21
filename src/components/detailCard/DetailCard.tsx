import React from 'react';

import APPCONSTANTS from '../../constants/appConstants';
import IconButton from '../button/IconButton';
import Searchbar from '../searchbar/Searchbar';
import styles from './DetailCard.module.scss';

interface IDetailCardProps {
  header: string;
  buttonLabel?: string;
  isEdit?: boolean;
  children: React.ReactElement;
  onSearch?: (searchStr: string) => void;
  searchPlaceholder?: string;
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
  searchPlaceholder = APPCONSTANTS.SEARCH_BY_NAME,
  isSearch = false,
  onButtonClick,
  className = ''
}: IDetailCardProps): React.ReactElement => {
  return (
    <div className={`card ${styles.detail} ${className}`}>
      <div className={`card-header bg-transparent ${styles.header}`}>
        <div className={styles.headerLabel}>
          <span>{header}</span>
        </div>
        <div className='d-flex align-items-center'>
          {isSearch && onSearch && (
            <div className={`${buttonLabel && onButtonClick ? 'me-1' : ''}`}>
              <Searchbar placeholder={searchPlaceholder} onSearch={onSearch} />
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
