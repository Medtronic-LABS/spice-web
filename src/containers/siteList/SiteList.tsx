import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import { getSiteListSelector, getSiteListLoadingSelector, getSiteListTotalSelector } from '../../store/site/selectors';
import { ISiteList } from '../../store/site/types';
import { fetchSiteListRequest } from '../../store/site/actions';
import toastCenter from '../../utils/toastCenter';
import Loader from '../../components/loader/Loader';

interface IMatchParams {
  regionId: string;
}

const SiteList = (props: IMatchParams): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });

  const dispatch = useDispatch();

  const sites = useSelector(getSiteListSelector);
  const loading = useSelector(getSiteListLoadingSelector);
  const siteCount = useSelector(getSiteListTotalSelector);

  const { regionId } = useParams<IMatchParams>();

  useEffect(() => {
    dispatch(
      fetchSiteListRequest({
        tenantId: regionId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        search: listParams.searchTerm,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.REGION_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch, regionId, listParams]);

  const handleSearch = (searchString: string) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: 1,
        searchTerm: searchString
      };
      return newObj;
    });
  };

  const handlePage = (pageNo: number, rowsPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: pageNo,
        rowsPerPage
      };
      return newObj;
    });
  };

  const openAddModal = () => {
    // To-Do edit site data
  };
  const handleSiteDelete = () => {
    // To-Do delete site data
  };

  const formatOperatingUnit = (site: ISiteList) => {
    return `${site?.operatingunit?.name}`;
  };
  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Site'
          header='Sites'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openAddModal}
        >
          <CustomTable
            rowData={sites}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              {
                id: 2,
                name: 'site_type',
                label: 'Site',
                width: '110px'
              },
              {
                id: 3,
                name: 'operatingunit',
                label: 'Operating unit',
                width: '140px',
                cellFormatter: formatOperatingUnit
              },
              {
                id: 4,
                name: 'email',
                label: 'Email',
                width: '140px'
              }
            ]}
            isDelete={true}
            isEdit={true}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={siteCount}
            onDeleteClick={handleSiteDelete}
            handlePageChange={handlePage}
            confirmationTitle={APPCONSTANTS.SITE_LIST_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.SITE_LIST_DELETE_TITLE}
          />
        </DetailCard>
      </div>
    </>
  );
};

export default SiteList;
