import React, { useCallback } from 'react';
import { Link } from 'react-router-dom';

import ArrowRight from '../../assets/images/arrow-right-small.svg';

import styles from './SummaryCard.module.scss';

export interface ISummaryInfo {
  label: string;
  value: string | number;
  type?: 'number' | 'string';
  route: string;
  disableEllipsis?: boolean;
}

export interface ISummaryCardProps {
  title: string;
  sub?: string;
  img?: string;
  data: ISummaryInfo[];
  detailRoute?: string;
  disableImg?: boolean;
  titleClassName?: string;
}

const SummaryCard = ({
  data,
  title = '',
  img,
  detailRoute,
  disableImg,
  titleClassName
}: ISummaryCardProps) => {
  const handleLinkHover = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      // this classname is added only after mouse enters the element
      // this is to prevent the animation to be shown during component mount
      try {
        (e.target as HTMLAnchorElement)?.classList?.add(
          styles.animationEnabled
        );
      } catch (e) {
        console.error(e);
      }
    },
    []
  );
  return (
    <div
      className={`${styles.summaryCard} px-1dot25 d-flex mw-0 \
      align-items-sm-center align-items-start \
      flex-sm-row flex-column
      flex-sm-nowrap flex-wrap \
      justify-content-sm-between justify-content-start \
      `}
    >
      {title && (
        <div className='d-flex align-items-center align-self-center mw-0 py-dot5'>
          {img ? (
            <img
              src={img}
              alt='more'
              className={`me-dot625 rounded-circle ${styles.countryLogo}`}
            />
          ) : null}
          {!img && !disableImg ? (
            <div
              className={`me-dot625 rounded-circle d-flex align-items-center justify-content-center fw-bold ${styles.countryLogo} ${styles.custom}`}
            >
              {title.charAt(0).toUpperCase()}
            </div>
          ) : null}
          <div className='d-flex flex-column mw-0'>
            <div
              className={`highlight-text fw-bold text-ellipsis ${styles.title} ${titleClassName}`}
              title={title}
            >
              {title}
            </div>
          </div>
        </div>
      )}
      {data.map(({ label, value, route, disableEllipsis }, i) => (
        <Link
          className={`${styles.summaryElement} py-sm-1dot125 py-dot5 px-sm-1 px-dot5 d-flex flex-column mw-0`}
          key={`${label}_${i}`}
          to={route}
        >
          <div className='highlight-text'>{value}</div>
          <div
            className={`subtle-small-text ${
              disableEllipsis ? '' : 'text-ellipsis'
            }`}
          >
            {label}
          </div>
        </Link>
      ))}
      <Link
        to={detailRoute || '#'}
        className={`align-self-center ${styles.moveForward} my-dot5`}
        onMouseEnter={handleLinkHover}
      >
        <img src={ArrowRight} alt='' />
      </Link>
    </div>
  );
};

export default SummaryCard;
