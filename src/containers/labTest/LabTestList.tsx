import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PROTECTED_ROUTES } from '../../constants/route';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { fetchLabtestsRequest } from '../../store/labTest/actions';
import ERRORS from '../../constants/error';
import toastCenter from '../../utils/toastCenter';
import { labtestLoadingSelector, labtestsSelector, labtestCountSelector } from '../../store/labTest/selectors';
import { ILabTest, ILabTestForm, ILabTestFormValues } from '../../store/labTest/types';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Shows the lab test list
 * @returns {React.ReactElement}
 */
const LabTestList = (props: IMatchProps): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setrowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const dispatch = useDispatch();
  const loading = useSelector(labtestLoadingSelector);
  const labTestList = useSelector(labtestsSelector);
  const labTestCount = useSelector(labtestCountSelector);
  const labtestToBeEdited = useRef<ILabTestFormValues>({} as ILabTestFormValues);
  const [isOpenEditModal, setOpenEditModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDetails = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchLabtestsRequest({
          data: {
            tenant_id: props.match.params.tenantId,
            skip: (pageNo - 1) * rowPerPage,
            limit: rowPerPage,
            searchName: searchString
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_LIST_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, props.match.params.tenantId, searchTerm]
  );

  useEffect(() => {
    fetchDetails(page, rowsPerPage, searchTerm);
  }, [dispatch, fetchDetails, props.match.params.tenantId, rowsPerPage, searchTerm, page]);

  const handleSearch = (search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  };

  const openAddLabTest = () => {
    props.history.push(
      PROTECTED_ROUTES.addLabTest
        .replace(':regionId', props.match.params.regionId)
        .replace(':tenantId', props.match.params.tenantId)
    );
  };

  const handlePage = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setrowsPerPage(rowPerPage);
  };

  const openDeleteLabTest = (editData: {}) => {
    // TO-DO: Implement Lab test Delete
  };

  /**
   * Handle for modal cancel
   */
  const handleCancelClick = () => {
    setOpenEditModal(false);
  };

  const openEditModal = (editData: ILabTest) => {
    // TO-DO: Implement Lab test edit modal
  };

  const handleLabTestEditFormSubmit = (values: ILabTestForm) => {
    // TO-DO: Implement Lab test form submit API integration
  };

  return (
    <div className={`row g-dot625`}>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Lab Test'
          header='Lab Test List'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openAddLabTest}
        >
          <CustomTable
            rowData={labTestList}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'name',
                width: '140px'
              },
              {
                id: 2,
                name: 'unit',
                label: 'UNIT OF TEST VALUE',
                width: '125px'
              },
              {
                id: 3,
                name: 'gender',
                label: 'GENDER',
                width: '125px'
              },
              {
                id: 5,
                name: 'minimum_value',
                label: 'MIN - MAX VALUE',
                width: '110px',
                cellFormatter: (labtest: ILabTest) => `${labtest.minimum_value} - ${labtest.maximum_value}`
              }
            ]}
            isEdit={true}
            isDelete={true}
            page={page}
            rowsPerPage={rowsPerPage}
            count={labTestCount}
            onRowEdit={openEditModal}
            onDeleteClick={openDeleteLabTest}
            confirmationTitle={APPCONSTANTS.LABTEST_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.LABTEST_DELETE_TITLE}
            handlePageChange={handlePage}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default LabTestList;
