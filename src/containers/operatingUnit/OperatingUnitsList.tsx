import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

import APPCONSTANTS from '../../constants/appConstants';
import { operatingUnitListSelector } from '../../store/operatingUnit/selectors';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';

/**
 * Lists all the operating units
 * Provides search feature
 * @returns {React.ReactElement}
 */
const OperatingUnitsList = (): React.ReactElement => {
  const operatingUnitsList = useSelector(operatingUnitListSelector);

  const onSearch = useCallback((search: string) => {
    // To-Do onsearch
  }, []);

  const openAddOperatingUnit = () => {
    // To-Do: open dialogue
  };

  return (
    <div className={`row g-dot625`}>
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Operating Units'
          header='Operating Units'
          isSearch={true}
          onSearch={onSearch}
          onButtonClick={openAddOperatingUnit}
        >
          <CustomTable
            rowData={operatingUnitsList}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'name',
                width: '125px'
              },
              {
                id: 2,
                name: 'email',
                label: 'EMAIL',
                width: '110px'
              },
              {
                id: 3,
                name: 'address',
                label: 'ADDRESS',
                width: '200px'
              },
              {
                id: 5,
                name: 'county',
                label: 'COUNTRY',
                width: '140px'
              },
              {
                id: 5,
                name: 'accounts',
                label: 'ACCOUNTS',
                width: '140px'
              }
            ]}
            isEdit={true}
            isDelete={true}
            confirmationTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_TITLE}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default OperatingUnitsList;
