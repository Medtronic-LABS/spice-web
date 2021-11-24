import React, { useCallback, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router';

import APPCONSTANTS from '../../constants/appConstants';
import {
  operatingUnitListCountSelector,
  operatingUnitListSelector,
  operatingUnitLoadingSelector
} from '../../store/operatingUnit/selectors';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import Loader from '../../components/loader/Loader';
import { fetchOperatingUnitListRequest } from '../../store/operatingUnit/actions';
import ERRORS from '../../constants/error';
import toastCenter from '../../utils/toastCenter';
import { IOperatingUnitList } from '../../store/operatingUnit/types';
import { PROTECTED_ROUTES } from '../../constants/route';

/**
 * Lists all the operating units
 * Provides search feature
 * @returns {React.ReactElement}
 */
const OperatingUnitsList = (): React.ReactElement => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const history = useHistory();
  const operatingUnitsList = useSelector(operatingUnitListSelector);
  const loading = useSelector(operatingUnitLoadingSelector);
  const listCount = useSelector(operatingUnitListCountSelector);
  // Considering this component can be rendered under ouByRegion and ouByAccount routes
  // taking all the possible params(ie: accountId & regionId) to determine current route
  const {
    regionId = '',
    accountId = '',
    tenantId = ''
  } = useParams<{ regionId?: string; accountId?: string; tenantId?: string }>();

  /**
   * to load Operating Unit List data.
   * @param Operating Unit List
   */
  const fetchList = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchOperatingUnitListRequest({
          tenantId,
          skip: (pageNo - 1) * rowPerPage,
          limit: rowPerPage,
          search: searchString,
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_LIST_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, tenantId, searchTerm]
  );

  useEffect(() => {
    setPage(1);
    fetchList(1, rowsPerPage);
  }, [dispatch, fetchList, rowsPerPage]);

  const handleSearch = useCallback(
    (search: string) => {
      setPage(1);
      setSearchTerm(search);
      fetchList(1, rowsPerPage, search);
    },
    [fetchList, rowsPerPage]
  );

  const openAddOperatingUnit = useCallback(() => {
    history.push(
      PROTECTED_ROUTES.createOuByRegion
        .replace(':regionId', regionId)
        .replace(':accountId', accountId)
        .replace(':tenantId', tenantId)
    );
  }, [history, regionId, accountId, tenantId]);

  const onPageChange = (pageNo: number, rowPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(rowPerPage);
    fetchList(pageNo, rowPerPage);
  };

  const handleRowClick = (data: any) => {
    history.push(PROTECTED_ROUTES.ouSummary.replace(':ouId', data._id).replace(':tenantId', data.tenant_id));
  };

  return (
    <>
      {loading && <Loader />}
      <div className={`row g-dot625`}>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Operating Unit'
            header='Operating Unit/s'
            isSearch={true}
            onSearch={handleSearch}
            onButtonClick={openAddOperatingUnit}
          >
            <CustomTable
              rowData={operatingUnitsList}
              columnsDef={[
                { id: 1, name: 'name', label: 'NAME', width: '260px' },
                {
                  id: 2,
                  name: 'accounts',
                  label: 'ACCOUNT',
                  width: '200px',
                  cellFormatter: (ouList: IOperatingUnitList) => ouList.accounts?.name
                },
                { id: 3, name: 'email', label: 'EMAIL', width: '270px' }
              ]}
              isEdit={true}
              isDelete={false}
              page={page}
              rowsPerPage={rowsPerPage}
              count={listCount}
              handlePageChange={onPageChange}
              isRowEdit={true}
              handleRowClick={handleRowClick}
              confirmationTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_TITLE}
            />
          </DetailCard>
        </div>
      </div>
    </>
  );
};

export default OperatingUnitsList;
