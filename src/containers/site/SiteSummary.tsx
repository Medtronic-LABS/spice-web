import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import Loader from '../../components/loader/Loader';
import ERRORS from '../../constants/error';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';

import { ISiteUserFetch } from '../../store/site/types';
import { fetchSiteSummaryRequest, fetchSiteSummaryUsersRequest } from '../../store/site/actions';

import styles from './Site.module.scss';
import { getSiteLoadingSelector, siteSelector } from '../../store/site/selectors';

interface IMatchParams {
  siteId: string;
  tenantId: string;
}

interface ISummaryUsersState {
  data?: ISiteUserFetch[];
  total?: number;
  loading: boolean;
}

interface IListParamsState {
  page: number;
  rowsPerPage: number;
  searchTerm: string;
}

const SiteSummary = (): React.ReactElement => {
  const dispatch = useDispatch();
  const { siteId, tenantId } = useParams<IMatchParams>();

  const summaryDetails = useSelector(siteSelector);
  const loading = useSelector(getSiteLoadingSelector);
  const [summaryUsers, setSummaryUsers] = useState<ISummaryUsersState>({
    loading: true
  });

  const [listParams, setListReqParams] = useState<IListParamsState>({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });

  /*
   * To Handle initial data loading, pagination and search
   * requests for users table
   */
  useEffect(() => {
    dispatch(
      fetchSiteSummaryUsersRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        searchParams: listParams.searchTerm,
        successCb: turnOffUsersTableLoading,
        failureCb: (e) => {
          turnOffUsersTableLoading();
          fetchFailure(e, APPCONSTANTS.SITE_USERS_FETCH_ERROR);
        }
      })
    );
  }, [listParams, tenantId, dispatch]);

  /*
   * Load initial site summary details
   */
  useEffect(() => {
    dispatch(
      fetchSiteSummaryRequest({
        tenantId,
        id: siteId,
        failureCb: (e) => {
          fetchFailure(e, APPCONSTANTS.SITE_SUMMARY_FETCH_ERROR);
        }
      })
    );
  }, [tenantId, siteId, dispatch]);

  const fetchFailure = (e: Error, errorMessage: string) => {
    if (e.message === ERRORS.NETWORK_ERROR.message) {
      toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
    } else {
      toastCenter.error(APPCONSTANTS.OOPS, errorMessage);
    }
  };

  const handleSearch = (searchString: string) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: 1,
        searchTerm: searchString,
        loading: true
      };
      return newObj;
    });
  };

  const handlePage = (pageNo: number, rowsPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: pageNo,
        rowsPerPage,
        loading: true
      };
      return newObj;
    });
  };

  const turnOffUsersTableLoading = (data: ISiteUserFetch[] | any[] = [], total = 0) => {
    setSummaryUsers({ data, total, loading: false });
  };

  const openSiteEditModal = () => {
    // To-Do: open edit Modal Dialogue
  };

  /**
   * Handler for site user delete action
   */
  const handleSiteUserDeleteClick = () => {
    // To-Do: delete user
  };

  /*
   * Add a user
   */
  const openAddModal = () => {
    // To-Do: Add user
  };

  /*
   * Edit a user
   */
  const openEditModal = () => {
    // To-Do: Edit user
  };

  /**
   * Generates the full name using first name and last name
   * @param user
   * @returns
   */
  const formatName = (user: any) => {
    return `${user.first_name} ${user.last_name}`;
  };

  /**
   * Formates the display string
   * @param rawString
   * @returns string or '--'
   */
  const formatToDisplay = (rawString: string | number | undefined) => {
    return rawString ? rawString : '--';
  };

  /**
   * Formates the display string
   * @param user
   * @returns user role
   */
  const formatRole = (user: ISiteUserFetch) => {
    return user.role_name.join(',');
  };

  return (
    <div className='row g-dot625'>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Edit Site Details'
          isEdit={true}
          header='Site Summary'
          onButtonClick={openSiteEditModal}
        >
          <div className='row gy-1 p-1dot25'>
            {loading && <Loader />}
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Site Name</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.name)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Site Email ID</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.email)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Site</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.site_type)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Account</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.accounts?.name)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Operating Unit</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.operatingunit?.name)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>County</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.county?.name)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Operating city</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.city)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Pin code</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.postal_code)}</div>
            </div>
            <div className='col-lg-4 col-sm-6'>
              <div className={styles.title}>Location</div>
              <div className={styles.value}>{formatToDisplay(summaryDetails?.location)}</div>
            </div>
          </div>
        </DetailCard>
      </div>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add User'
          header='Site Users'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openAddModal}
        >
          <CustomTable
            rowData={summaryUsers.data || []}
            loading={summaryUsers.loading}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px',
                cellFormatter: formatName
              },
              { id: 2, name: 'role', label: 'ROLE', width: '100px', cellFormatter: formatRole },
              { id: 3, name: 'email', label: 'Email ID', width: '220px' },
              {
                id: 4,
                name: 'gender',
                label: 'Gender',
                width: '110px'
              },
              {
                id: 5,
                name: 'phone_number',
                label: 'Contact Number',
                width: '140px'
              }
            ]}
            isEdit={false}
            isDelete={false}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={summaryUsers.total}
            onRowEdit={openEditModal}
            onDeleteClick={handleSiteUserDeleteClick}
            handlePageChange={handlePage}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default SiteSummary;
