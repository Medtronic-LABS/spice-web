import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { formatDate } from '../../utils/validation';
import Loader from '../../components/loader/Loader';

import { programListSelector, programLoadingSelector } from '../../store/program/selectors';
import { IProgramList } from '../../store/program/types';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

const ProgramList = (props: IMatchParams): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });

  const programs = useSelector(programListSelector);
  const loading = useSelector(programLoadingSelector);

  /**
   * to load Program List data.
   * @param program List
   */
  const fetchList = useCallback(() => {
    // fetch list dispatch
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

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
    // create program code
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
