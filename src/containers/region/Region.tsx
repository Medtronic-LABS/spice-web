import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import SummaryCard from '../../components/summaryCard/SummaryCard';
import Searchbar from '../../components/searchbar/Searchbar';
import Loader from '../../components/loader/Loader';
import Dropdown from '../../components/dropdown/Dropdown';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import { useLoadMorePagination } from '../../hooks/pagination';
import { fetchRegionsRequest } from '../../store/region/actions';
import {
  getRegionsCountSelector,
  getRegionsLoadingMoreSelector,
  getRegionsLoadingSelector,
  getRegionsSelector
} from '../../store/region/selectors';
import { appendZeroBefore } from '../../utils/commonUtils';
import toastCenter from '../../utils/toastCenter';

import styles from './Region.module.scss';
import { PROTECTED_ROUTES } from '../../constants/route';

const regionDropdownMenuItems = [
  { route: '/', menuText: 'Super Admin', menuClass: 'no-pointer-events' },
  { route: PROTECTED_ROUTES.createRegion, menuText: 'Region' }
];

/**
 * Lists all the regions
 * Provides search feature
 * Provided the links to navigate to creation page of super admin and region
 * @returns {React.ReactElement}
 */
const Region = (): React.ReactElement => {
  const dispatch = useDispatch();
  const regions = useSelector(getRegionsSelector);
  const regionsCount = useSelector(getRegionsCountSelector);
  const loading = useSelector(getRegionsLoadingSelector);
  const loadingMore = useSelector(getRegionsLoadingMoreSelector);
  const { isLastPage, loadMore, resetPage } = useLoadMorePagination({
    total: regionsCount,
    itemsPerPage: APPCONSTANTS.REGIONS_PER_PAGE,
    onLoadMore: ({ skip, limit, onFail }) => {
      dispatch(
        fetchRegionsRequest({
          skip,
          limit,
          isLoadMore: true,
          failureCb: (e) => {
            onFail();
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(
                APPCONSTANTS.NETWORK_ERROR,
                APPCONSTANTS.CONNECTION_LOST
              );
            } else {
              toastCenter.error(
                APPCONSTANTS.OOPS,
                APPCONSTANTS.REGION_FETCH_ERROR
              );
            }
          }
        })
      );
    }
  });

  useEffect(() => {
    dispatch(
      fetchRegionsRequest({
        skip: 0,
        limit: APPCONSTANTS.REGIONS_PER_PAGE,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(
              APPCONSTANTS.NETWORK_ERROR,
              APPCONSTANTS.CONNECTION_LOST
            );
          } else {
            toastCenter.error(
              APPCONSTANTS.OOPS,
              APPCONSTANTS.REGION_FETCH_ERROR
            );
          }
        }
      })
    );
  }, [dispatch]);

  const searchText = useRef<string>('');
  const onSearch = useCallback(
    (search: string) => {
      searchText.current = search;
      dispatch(
        fetchRegionsRequest({
          skip: 0,
          limit: APPCONSTANTS.REGIONS_PER_PAGE,
          search,
          successCb: () => resetPage(),
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(
                APPCONSTANTS.NETWORK_ERROR,
                APPCONSTANTS.CONNECTION_LOST
              );
            } else {
              toastCenter.error(
                APPCONSTANTS.OOPS,
                APPCONSTANTS.REGION_FETCH_ERROR
              );
            }
          }
        })
      );
    },
    [dispatch, resetPage]
  );

  const parsedData = useMemo(
    () =>
      regions.map(({ OUcount, sitecount, accountscount, name, _id }) => ({
        region: name,
        route: PROTECTED_ROUTES.regionSummary.replace(':regionId', _id),
        data: [
          {
            type: 'number',
            value: Number(accountscount)
              ? appendZeroBefore(accountscount, 2)
              : '-',
            label: 'Account/s',
            disableEllipsis: true,
            route: '#'
          },
          {
            type: 'number',
            value: Number(OUcount) ? appendZeroBefore(OUcount, 2) : '-',
            label: 'Operating Unit/s',
            route: '#'
          },
          {
            type: 'number',
            value: Number(sitecount) ? appendZeroBefore(sitecount, 2) : '-',
            label: 'Site/s',
            disableEllipsis: true,
            route: '#'
          }
        ]
      })),
    [regions]
  );

  const noRegionsAvailable = !(searchText.current || parsedData.length);
  const noSearchResultAvailable = Boolean(
    searchText.current && !parsedData.length
  );

  return (
    <div className={`position-relative ${styles.regionContainer}`}>
      <div className={styles.regionsList}>
        <div className='row'>
          <div
            className={`col-12 d-flex align-items-sm-center align-items-start flex-sm-row flex-column ${styles.regionHeader}`}
          >
            <h4 className='page-title mb-sm-0 mb-dot5'>Regions</h4>
            {!noRegionsAvailable && (
              <>
                <span className='ms-sm-auto mb-sm-0 mb-1'>
                  <Searchbar
                    placeholder='Search Region'
                    onSearch={onSearch}
                    isOutlined={false}
                  />
                </span>
                <span className='ms-sm-1dot5'>
                  <Dropdown
                    label='Create new'
                    menuItems={regionDropdownMenuItems}
                  />
                </span>
              </>
            )}
          </div>
          {parsedData.map(
            ({ data, partOf, route, ...regionInfo }: any, i: number) => (
              <div
                key={`region${i}`}
                className={`col-lg-6 col-12 mx-lg-0 mx-auto ${styles.regionWrapper}`}
              >
                <SummaryCard
                  key={`region${i}`}
                  data={data as any}
                  regionInfo={regionInfo}
                  detailRoute={route}
                />
              </div>
            )
          )}
          {noRegionsAvailable && !loading && (
            <div
              className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}
            >
              <div className='fw-bold highlight-text'>Let’s Get Started!</div>
              <div className='subtle-color fs-dot875 lh-1dot25 mb-1'>
                Create a new region or super admin
              </div>
              <Dropdown
                label='Create new'
                menuItems={regionDropdownMenuItems}
                className='mx-auto'
              />
            </div>
          )}
          {noSearchResultAvailable && (
            <div
              className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}
            >
              <div className='fw-bold highlight-text'>No regions available</div>
              <div className='subtle-color fs-dot875 lh-1dot25 mb-1'>
                Try changing the search keyword
              </div>
            </div>
          )}
          {!isLastPage && !loadingMore && (
            <div className='col-12 text-center mt-3dot75'>
              <button
                className={`btn primary-btn ${styles.loadMoreBtn}`}
                onClick={loadMore}
              >
                Load More<b className={styles.ellipsis}>...</b>
              </button>
            </div>
          )}
          {loadingMore || loading ? (
            <div
              className={loadingMore ? `${styles.loaderWrapper} mt-3dot75` : ''}
            >
              <Loader isFulllScreen={!loadingMore} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Region;
