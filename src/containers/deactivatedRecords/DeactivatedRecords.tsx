import { useCallback, useMemo, useState, useEffect } from 'react';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import APPCONSTANTS from '../../constants/appConstants';
import { accountsCountSelector, accountsLoadingSelector, getAccountsSelector } from '../../store/account/selectors';
import { useDispatch, useSelector } from 'react-redux';
import { activateAccountReq, fetchAccountsRequest, removeDeactivatedAccountList } from '../../store/account/actions';
import ERRORS from '../../constants/error';
import toastCenter from '../../utils/toastCenter';
import { roleSelector, tenantIdSelector } from '../../store/user/selectors';
import { IAccount } from '../../store/account/types';
import { formatDate } from '../../utils/validation';

const DeactivatedRecords = (): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const dispatch = useDispatch();
  const loading = useSelector(accountsLoadingSelector);
  const deactivatedRecords = useSelector(getAccountsSelector);
  const deactivatedRecordsCount = useSelector(accountsCountSelector);
  const tenantId = useSelector(tenantIdSelector);
  const [searchTerm, setSearchTerm] = useState('');
  const role = useSelector(roleSelector);
  const { ROLES } = APPCONSTANTS;

  const fetchDetails = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchAccountsRequest({
          tenantId: ROLES.REGION_ADMIN === role ? tenantId : '',
          skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
          limit: rowPerPage,
          isActive: false,
          search: searchString,
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.DEACTIVATED_RECORDS_FETCH_ERROR);
            }
          }
        })
      );
    },
    [ROLES.REGION_ADMIN, dispatch, role, searchTerm, tenantId]
  );

  useEffect(() => {
    fetchDetails(page, rowsPerPage, searchTerm);
    return () => {
      dispatch(removeDeactivatedAccountList());
    };
  }, [dispatch, fetchDetails, page, rowsPerPage, searchTerm]);

  const handlePageChange = (pageNo: number, limit: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(limit);
  };

  /**
   * Handler to open activate modal
   * @param values
   */
  const openActivateModal = (value: IAccount) => {
    dispatch(
      activateAccountReq({
        data: { tenant_id: value?.tenant_id },
        successCb: () => {
          fetchDetails(page, rowsPerPage);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_ACTIVATE_SUCCESS);
        },
        failureCb: (e) => {
          toastCenter.error(APPCONSTANTS.ERROR, e?.message || APPCONSTANTS.ACCOUNT_ACTIVATE_FAIL);
        }
      })
    );
  };

  const handleSearch = useCallback((search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  }, []);

  const columnDefs = useMemo(
    () => [
      {
        id: 1,
        name: 'name',
        label: 'Name'
      },
      {
        id: 2,
        name: 'updated_at',
        label: 'Date Activated',
        cellFormatter: (data: IAccount) => {
          if (data?.updated_at) {
            return formatDate(data.updated_at, { month: 'short', format: 'DD MM, YYYY' });
          } else {
            return '';
          }
        }
      },
      {
        id: 3,
        name: 'status',
        label: 'Deactivated Reason'
      }
    ],
    []
  );

  return (
    <div className='row g-dot625'>
      <div className='col-12'>
        <DetailCard header='Deactivated Records' isSearch={true} onSearch={handleSearch}>
          <CustomTable
            loading={loading}
            rowData={deactivatedRecords}
            columnsDef={columnDefs}
            isEdit={false}
            isDelete={false}
            isActivate={true}
            page={page}
            rowsPerPage={rowsPerPage}
            count={deactivatedRecordsCount}
            handlePageChange={handlePageChange}
            onActivateClick={openActivateModal}
            activateConfirmationTitle={APPCONSTANTS.ACTIVATE_ACCOUNT_CONFIRMATION}
            activateTitle={APPCONSTANTS.ACTIVATE_ACCOUNT_TITLE}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default DeactivatedRecords;
