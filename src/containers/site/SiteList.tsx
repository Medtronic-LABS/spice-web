import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';

import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import { getSiteListSelector, getSiteLoadingSelector, getSiteListTotalSelector } from '../../store/site/selectors';
import { ISiteList } from '../../store/site/types';
import { fetchSiteListRequest } from '../../store/site/actions';
import toastCenter from '../../utils/toastCenter';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  ouId?: string;
  accountId?: string;
}

const SiteList = (props: IMatchParams): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });

  const dispatch = useDispatch();
  const history = useHistory();

  const sites = useSelector(getSiteListSelector);
  const loading = useSelector(getSiteLoadingSelector);
  const siteCount = useSelector(getSiteListTotalSelector);

  const { regionId, tenantId, accountId, ouId } = useParams<IMatchParams>();

  useEffect(() => {
    dispatch(
      fetchSiteListRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        search: listParams.searchTerm,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SITE_FETCH_ERROR);
          }
        }
      })
    );
  }, [listParams, tenantId, dispatch]);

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

  const openCreateSite = () => {
    const url = ((regionId && PROTECTED_ROUTES.createSiteByRegion) ||
      (accountId && PROTECTED_ROUTES.createSiteByAccount) ||
      (ouId && PROTECTED_ROUTES.createSiteByOU)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:ouId)/, (regionId || ouId || accountId) as string)
    );
  };

  const formatOperatingUnit = (site: ISiteList) => {
    return site?.operatingunit?.name;
  };

  const handleRowClick = (data: any) => {
    history.push(PROTECTED_ROUTES.siteSummary.replace(':siteId', data._id).replace(':tenantId', data.tenant_id));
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
          onButtonClick={openCreateSite}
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
            isDelete={false}
            isEdit={true}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={siteCount}
            handlePageChange={handlePage}
            handleRowClick={handleRowClick}
          />
        </DetailCard>
      </div>
    </>
  );
};

export default SiteList;
