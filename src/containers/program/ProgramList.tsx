import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { formatDate } from '../../utils/validation';
import Loader from '../../components/loader/Loader';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';

import { programListSelector, programListTotalSelector, programLoadingSelector } from '../../store/program/selectors';
import { IProgramList } from '../../store/program/types';
import { PROTECTED_ROUTES } from '../../constants/route';
import { clearProgramList, fetchProgramListRequest } from '../../store/program/actions';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

const ProgramList = (props: IMatchParams): React.ReactElement => {
  const { regionId, tenantId, accountId, OUId, siteId } = useParams<IMatchParams>();
  const history = useHistory();
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });

  const dispatch = useDispatch();
  const programCount = useSelector(programListTotalSelector);
  const programs = useSelector(programListSelector);
  const loading = useSelector(programLoadingSelector);

  /**
   * To remove Program List cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearProgramList());
    };
  }, [dispatch]);

  /**
   * to load Program List data.
   * @param program List
   */
  const fetchList = useCallback(() => {
    const query = {
      country: regionId,
      account: accountId,
      operating_unit: OUId,
      site: siteId
    };
    Object.keys(query).forEach((key) => {
      if (!query[key as keyof typeof query]) {
        delete query[key as keyof typeof query];
      }
    });
    dispatch(
      fetchProgramListRequest({
        data: {
          ...query,
          skip: (listParams.page - 1) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          search: listParams.searchTerm
        },
        failureCb: (e) => requestFailure(e, APPCONSTANTS.PROGRAM_FETCH_ERROR)
      })
    );
  }, [dispatch, accountId, OUId, regionId, siteId, listParams]);

  useEffect(() => {
    fetchList();
  }, [dispatch, listParams, tenantId, fetchList]);

  const requestFailure = (e: Error, errorMessage: string) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, errorMessage));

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

  const openCreateProgram = () => {
    const url = ((regionId && PROTECTED_ROUTES.createProgramByRegion) ||
      (accountId && PROTECTED_ROUTES.createProgramByAccount) ||
      (OUId && PROTECTED_ROUTES.createProgramByOU) ||
      (siteId && PROTECTED_ROUTES.createProgramBySite)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)|(:siteId)/, (regionId || OUId || accountId || siteId) as string)
    );
  };

  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Program'
          header='Program'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openCreateProgram}
        >
          <CustomTable
            rowData={programs}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              {
                id: 2,
                name: 'site',
                label: 'Site Name',
                width: '110px'
              },
              {
                id: 3,
                name: 'created_at',
                label: 'Created At',
                width: '140px',
                cellFormatter: (data: IProgramList) =>
                  data?.created_at ? formatDate(data.created_at, { month: 'short', format: 'YYYY-MM-DD' }) : ''
              },
              {
                id: 4,
                name: 'is_active',
                label: 'Status',
                width: '140px',
                cellFormatter: (data: IProgramList) => (data?.is_active ? 'Active' : 'In-Active')
              }
            ]}
            isDelete={false}
            isEdit={false}
            count={programCount}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            handlePageChange={handlePage}
          />
        </DetailCard>
      </div>
    </>
  );
};

export default ProgramList;
