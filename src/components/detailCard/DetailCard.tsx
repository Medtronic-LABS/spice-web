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
  bodyClassName?: string;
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
  className = '',
  bodyClassName = ''
}: IDetailCardProps): React.ReactElement => {
  const buttonClass = `${buttonLabel && onButtonClick ? 'me-1 mt-1' : 'mt-0'} mt-lg-0`;
  const searchClass = `${isSearch ? 'mt-1' : ''}  mt-lg-0`;
  return (
    <div className={`card ${styles.detail} ${className}`}>
      <div className={`card-header bg-transparent flex-wrap flex-lg-nowrap ${styles.header}`}>
        <span className={`${styles.headerLabel} ${isSearch && buttonLabel && onButtonClick ? '' : 'w-auto'}`}>
          {header}
        </span>
        <div
          className={`d-flex justify-content-between  ${
            buttonLabel && onButtonClick ? 'justify-content-lg-end' : ''
          }  ${isSearch && buttonLabel ? 'flex-grow-1' : 'flex-grow-0'} flex-grow-md-0`}
        >
          {isSearch && onSearch ? (
            <div className={buttonClass}>
              <Searchbar placeholder={searchPlaceholder} onSearch={onSearch} />
            </div>
          ) : (
            <span />
          )}
          {buttonLabel && onButtonClick ? (
            <div className={searchClass}>
              <IconButton label={buttonLabel} isEdit={isEdit} handleClick={onButtonClick} />
            </div>
          ) : null}
        </div>
      </div>
      <div className={`card-body p-0 ${bodyClassName}`}>{children}</div>
    </div>
  );
};

export default DetailCard;
