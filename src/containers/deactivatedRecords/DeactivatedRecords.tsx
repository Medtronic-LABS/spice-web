import { useCallback, useMemo, useState } from 'react';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import APPCONSTANTS from '../../constants/appConstants';
import { IAccount } from '../../store/account/types';

const DeactivatedRecords = (): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const deactivatedRecords = [
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account Two', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account Three', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account OnFour', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' },
    { name: 'Account One', updated_at: '03 Dec, 2021', reason: 'Contract expired' }
  ];
  const deactivatedRecordsCount = deactivatedRecords.length;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [searchTerm, setSearchTerm] = useState('');

  const handlePageChange = (pageNo: number, limit: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(limit);
  };

  /**
   * Handler to open activate modal
   * @param values
   */
  const openActivateModal = (value: IAccount) => {
    // TODO: to enable during the API integration.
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
        label: 'Date Activated'
      },
      {
        id: 3,
        name: 'reason',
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
