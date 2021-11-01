import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import Loader from '../../components/loader/Loader';
import Searchbar from '../../components/searchbar/Searchbar';
import SummaryCard, { ISummaryCardProps } from '../../components/summaryCard/SummaryCard';
import APPCONSTANTS from '../../constants/appConstants';
import { useLoadMorePagination } from '../../hooks/pagination';
import styles from './OperatingUnit.module.scss';
import { PROTECTED_ROUTES } from '../../constants/route';
import { appendZeroBefore } from '../../utils/commonUtils';
import {
  operatingUnitCountSelector,
  operatingUnitListSelector,
  operatingUnitLoadingSelector
} from '../../store/operatingUnit/selectors';

const OperatngUnitList = () => {
  const operatingUnits = useSelector(operatingUnitListSelector);
  const OperatingUnitCount = useSelector(operatingUnitCountSelector);
  const loading = useSelector(operatingUnitLoadingSelector);
  const loadingMore = false;
  const noOperatingUnitsAvailable = false;
  const noSearchResultAvailable = false;
  const { isLastPage, loadMore } = useLoadMorePagination({
    total: OperatingUnitCount,
    itemsPerPage: APPCONSTANTS.OPERATING_UNIT_PER_PAGE,
    onLoadMore: () => {
      // load more handling
    }
  });

  // const searchText = useRef<string>('');
  const onSearch = () => {
    // Handling search here
  };
  const parsedData: ISummaryCardProps[] = useMemo(
    () =>
      operatingUnits.map(({ sitecount, groupcount, name, _id }: any) => ({
        title: name,
        detailRoute: PROTECTED_ROUTES.ouSummary.replace(':ouId', _id),
        data: [
          {
            type: 'number',
            value: Number(sitecount) ? appendZeroBefore(sitecount, 2) : '-',
            label: 'Site/s',
            disableEllipsis: true,
            route: '#'
          },
          {
            type: 'number',
            value: Number(groupcount) ? appendZeroBefore(groupcount, 2) : '-',
            label: 'Group/s',
            route: '#'
          }
        ]
      })),
    [operatingUnits]
  );
  return (
    <div className={`position-relative ${styles.ouContainer}`}>
      <div className={styles.ouList}>
        <div className='row'>
          <div
            className={`col-12 mb-1dot25 d-flex align-items-sm-center align-items-start flex-sm-row flex-column ${styles.header}`}
          >
            <h4 className='page-title mb-sm-0 mb-dot5'>Operating Units</h4>
            {!noOperatingUnitsAvailable && (
              <>
                <span className='ms-sm-auto mb-sm-0 mb-1'>
                  <Searchbar placeholder='Search Operating Unit' onSearch={onSearch} isOutlined={false} />
                </span>
                <button className='ms-sm-1dot5 btn primary-btn' disabled={true}>
                  Create Operating Unit
                </button>
              </>
            )}
          </div>
          <div className='col-12'>
            <div className='row gx-1dot25 gy-1dot25'>
              {parsedData.map((summaryProps: ISummaryCardProps, i: number) => (
                <div key={`ou${i}`} className={`col-lg-4 col-md-6 col-12 mx-md-0 mx-auto ${styles.ouWrapper}`}>
                  <SummaryCard titleClassName={styles.ouSummaryTitle} {...summaryProps} />
                </div>
              ))}
            </div>
          </div>
          {noOperatingUnitsAvailable && !loading && (
            <div className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}>
              <div className='fw-bold highlight-text'>Let’s Get Started!</div>
              <div className='subtle-color fs-dot875 lh-1dot25 mb-1'>Create an operating unit</div>
              <button className='btn primary-btn mx-auto'>Create Operating Unit</button>
            </div>
          )}
          {noSearchResultAvailable && (
            <div className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}>
              <div className='fw-bold highlight-text'>No operating units available</div>
              <div className='subtle-color fs-dot875 lh-1dot25 mb-1'>Try changing the search keyword</div>
            </div>
          )}
          {!isLastPage && !loadingMore && (
            <div className='col-12 text-center mt-3dot75'>
              <button className={`btn primary-btn ${styles.loadMoreBtn}`} onClick={loadMore}>
                Load More<b className={styles.ellipsis}>...</b>
              </button>
            </div>
          )}
          {loadingMore || loading ? (
            <div className={loadingMore ? `${styles.loaderWrapper} mt-3dot75` : ''}>
              <Loader isFulllScreen={!loadingMore} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default OperatngUnitList;
