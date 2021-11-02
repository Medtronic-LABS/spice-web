import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { fetchAccountsRequest } from '../../store/account/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import {
  getAccountsLoadingSelector,
  getAccountsSelector,
  getAccountsCountSelector
} from '../../store/account/selectors';
import Loader from '../../components/loader/Loader';
import ERRORS from '../../constants/error';

interface IMatchParams {
  regionId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Shows the account list
 * @returns {React.ReactElement}
 */
const AccountList = (props: IMatchProps): React.ReactElement => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setrowsPerPage] = useState(10);
  const dispatch = useDispatch();
  const loading = useSelector(getAccountsLoadingSelector);
  const accountList = useSelector(getAccountsSelector);

  const accountsCount = useSelector(getAccountsCountSelector);

  useEffect(() => {
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.regionId,
        skip: 0,
        limit: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.REGION_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch, props.match.params.regionId]);

  const handleSearch = (search: string) => {
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.regionId,
        skip: 0,
        limit: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
        search,
        failureCb: (e) => {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SEARCH_ACCOUNT_ERROR);
        }
      })
    );
  };

  const openAddModal = () => {
    // To-Do need to add modal
  };

  const handlePage = (pageNo: number, rowPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setrowsPerPage(rowPerPage);
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.regionId,
        skip: (pageNo - 1) * rowPerPage,
        limit: rowPerPage,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
          }
        }
      })
    );
  };

  return (
    <div className={`${styles.accountContainer} row g-dot625`}>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Account'
          header='Account/s'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openAddModal}
        >
          <CustomTable
            rowData={accountList}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              { id: 2, name: 'email', label: 'Email ID', width: '220px' },
              {
                id: 3,
                name: 'address',
                label: 'Address',
                width: '140px'
              }
            ]}
            isEdit={true}
            isDelete={true}
            page={page}
            rowsPerPage={rowsPerPage}
            count={accountsCount}
            handlePageChange={handlePage}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default AccountList;
