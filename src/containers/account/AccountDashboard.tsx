import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';

import Loader from '../../components/loader/Loader';
import Searchbar from '../../components/searchbar/Searchbar';
import SummaryCard, { ISummaryCardProps } from '../../components/summaryCard/SummaryCard';
import APPCONSTANTS from '../../constants/appConstants';
import { useLoadMorePagination } from '../../hooks/pagination';
import { PROTECTED_ROUTES } from '../../constants/route';
import { appendZeroBefore } from '../../utils/commonUtils';
import {
  accountsCountSelector,
  accDashboardListSelector,
  accDashboardLoadingMoreSelector,
  accountsLoadingSelector
} from '../../store/account/selectors';
import { IDashboardAccounts } from '../../store/account/types';
import { fetchAccountsDashboardList } from '../../store/account/actions';
import ERRORS from '../../constants/error';
import toastCenter from '../../utils/toastCenter';
import { formDataIdSelector, tenantIdSelector } from '../../store/user/selectors';

import styles from './Account.module.scss';

const AccountDashboard = () => {
  const dispatch = useDispatch();
  const regionId = useSelector(formDataIdSelector);
  const tenantId = useSelector(tenantIdSelector);
  const accountList = useSelector(accDashboardListSelector);
  const count = useSelector(accountsCountSelector);
  const loading = useSelector(accountsLoadingSelector);
  const loadingMore = useSelector(accDashboardLoadingMoreSelector);
  const { push } = useHistory();
  const { isLastPage, loadMore, resetPage } = useLoadMorePagination({
    total: count,
    itemsPerPage: APPCONSTANTS.ACCOUNTS_PER_PAGE,
    onLoadMore: ({ skip, limit, onFail }) => {
      dispatch(
        fetchAccountsDashboardList({
          skip,
          limit,
          isLoadMore: true,
          failureCb: (e: Error) => {
            onFail();
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
            }
          }
        })
      );
    }
  });

  useEffect(() => {
    dispatch(
      fetchAccountsDashboardList({
        skip: 0,
        limit: APPCONSTANTS.ACCOUNTS_PER_PAGE,
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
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
        fetchAccountsDashboardList({
          skip: 0,
          limit: APPCONSTANTS.ACCOUNTS_PER_PAGE,
          search,
          successCb: () => resetPage(),
          failureCb: (e: Error) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, e.message);
            }
          }
        })
      );
    },
    [dispatch, resetPage]
  );
  const parsedData: ISummaryCardProps[] = useMemo(
    () =>
      accountList.map(({ site_count, ou_count, name, _id, form_data_id }: IDashboardAccounts) => ({
        title: name,
        _id,
        formId: form_data_id,
        detailRoute: PROTECTED_ROUTES.accountSummary.replace(':accountId', form_data_id).replace(':tenantId', _id),
        data: [
          {
            type: 'number',
            value: Number(ou_count) ? appendZeroBefore(ou_count, 2) : '-',
            label: 'Operating Units',
            disableEllipsis: true,
            route: '#'
          },
          {
            type: 'number',
            value: Number(site_count) ? appendZeroBefore(site_count, 2) : '-',
            label: 'Site/s',
            route: '#'
          }
        ]
      })),
    [accountList]
  );

  const noAccountsAvailable = !(searchText.current || parsedData.length);
  const noSearchRecordsAvailable = Boolean(searchText.current && !parsedData.length);

  const navigateToCreateAcc = () => {
    push(PROTECTED_ROUTES.createAccountByRegion.replace(':regionId', regionId).replace(':tenantId', tenantId));
  };

  return (
    <div className={`position-relative ${styles.accountContainer}`}>
      <div className={styles.accountsList}>
        <div className='row'>
          <div
            className={`col-12 mb-1dot25 d-flex align-items-sm-center align-items-start flex-sm-row flex-column ${styles.header}`}
          >
            <h4 className='page-title mb-sm-0 mb-dot5'>Accounts</h4>
            {!noAccountsAvailable && (
              <>
                <span className='ms-sm-auto mb-sm-0 mb-1'>
                  <Searchbar placeholder='Search account' onSearch={onSearch} isOutlined={false} />
                </span>
                <button className='ms-sm-1dot5 btn primary-btn' onClick={navigateToCreateAcc}>
                  Create Account
                </button>
              </>
            )}
          </div>
          <div className='col-12'>
            <div className='row gx-1dot25 gy-1dot25'>
              {parsedData.map((summaryProps: ISummaryCardProps, i: number) => (
                <div key={`account${i}`} className={`col-md-6 col-12 mx-md-0 mx-auto ${styles.accountWrapper}`}>
                  <SummaryCard {...summaryProps} />
                </div>
              ))}
            </div>
          </div>
          {noAccountsAvailable && !loading && (
            <div className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}>
              <div className='fw-bold highlight-text'>Let’s Get Started!</div>
              <div className='subtle-color fs-dot875 lh-1dot25 mb-1'>Create an account</div>
              <button className='btn primary-btn mx-auto' onClick={navigateToCreateAcc}>
                Create Account
              </button>
            </div>
          )}
          {noSearchRecordsAvailable && (
            <div className={`col-12 text-center mt-1 py-3dot75 ${styles.noData}`}>
              <div className='fw-bold highlight-text'>No accounts available</div>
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

export default AccountDashboard;
