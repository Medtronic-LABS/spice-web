import React, { useCallback, useState, useEffect, useRef } from 'react';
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
import {
  clearOperatingUnitDetail,
  clearOperatingUnitList,
  fetchOperatingUnitByIdReq,
  fetchOperatingUnitListRequest,
  setOperatingUnitDetails,
  updateOperatingUnitReq
} from '../../store/operatingUnit/actions';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { IOperatingUnitDetail, IOperatingUnitList } from '../../store/operatingUnit/types';
import { PROTECTED_ROUTES } from '../../constants/route';
import OperatingUnitForm from '../../components/operatingUnitForm/OperatingUnitForm';
import ModalForm from '../../components/modal/ModalForm';
import { IAccountOption } from '../../store/account/types';
import sessionStorageServices from '../../global/sessionStorageServices';
import { countryIdSelector } from '../../store/user/selectors';

interface IOperatingUnitFormValue {
  name: string;
  email: string;
  manager_name: string;
  manager_phone_number: string;
  account?: IAccountOption;
}

/**
 * Lists all the operating units
 * Provides search feature
 * @returns {React.ReactElement}
 */
const OperatingUnitsList = (): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const [searchTerm, setSearchTerm] = useState('');

  const dispatch = useDispatch();
  const history = useHistory();
  const countryId = useSelector(countryIdSelector);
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
          skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
          limit: rowPerPage,
          search: searchString,
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_LIST_FETCH_ERROR))
        })
      );
    },
    [dispatch, tenantId, searchTerm]
  );

  useEffect(() => {
    fetchList(page, rowsPerPage);
  }, [dispatch, fetchList, page, rowsPerPage]);

  /**
   * To remove OU List and OU Detail cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearOperatingUnitList());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback((search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  }, []);

  const openAddOperatingUnit = useCallback(() => {
    const pathname = regionId ? PROTECTED_ROUTES.createOUByRegion : PROTECTED_ROUTES.createOUByAccount;
    history.push(
      pathname.replace(':regionId', regionId).replace(':accountId', accountId).replace(':tenantId', tenantId)
    );
  }, [history, regionId, accountId, tenantId]);

  const handlePageChange = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(rowPerPage);
  };

  const [showOUEditModal, setShowOUEditModal] = useState(false);
  const OUToBeEdited = useRef<IOperatingUnitFormValue | {}>({});
  const openOUEditModal = useCallback(
    ({ _id, tenant_id }: IOperatingUnitDetail) => {
      dispatch(
        fetchOperatingUnitByIdReq({
          payload: { _id, tenant_id },
          successCb: (payload: IOperatingUnitDetail) => {
            OUToBeEdited.current = payload;
            setShowOUEditModal(true);
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL))
        })
      );
    },
    [dispatch]
  );
  const handleOUEdit = ({ name, account, tenant_id, _id }: IOperatingUnitDetail) => {
    dispatch(
      updateOperatingUnitReq({
        payload: {
          name,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
          account: account?._id,
          _id,
          tenant_id
        },
        successCb: () => {
          setShowOUEditModal(false);
          setPage(APPCONSTANTS.INITIAL_PAGE);
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL))
      })
    );
  };

  const handleRowClick = ({ _id, tenant_id, name }: IOperatingUnitList) => {
    dispatch(clearOperatingUnitDetail());
    dispatch(setOperatingUnitDetails({ _id, tenant_id, name }));
    history.push(PROTECTED_ROUTES.OUSummary.replace(':OUId', _id).replace(':tenantId', tenant_id));
  };
  return (
    <>
      {loading && <Loader />}
      <div className={`row g-0dot625`}>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Operating Unit'
            header='Operating Unit'
            isSearch={true}
            onSearch={handleSearch}
            onButtonClick={openAddOperatingUnit}
          >
            <CustomTable
              rowData={operatingUnitsList}
              columnsDef={[
                { id: 1, name: 'name', label: 'NAME', width: '200px' },
                {
                  id: 2,
                  name: 'account',
                  label: 'ACCOUNT',
                  width: '200px',
                  cellFormatter: (ouList: IOperatingUnitList) => ouList.account?.name
                }
              ]}
              isEdit={true}
              isDelete={false}
              page={page}
              rowsPerPage={rowsPerPage}
              count={listCount}
              handlePageChange={handlePageChange}
              isRowEdit={true}
              onRowEdit={openOUEditModal}
              handleRowClick={handleRowClick as any}
              confirmationTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_TITLE}
            />
          </DetailCard>
        </div>
      </div>
      <ModalForm
        title='Edit Operating Unit'
        cancelText='Cancel'
        submitText='Submit'
        show={showOUEditModal}
        handleCancel={() => setShowOUEditModal(false)}
        handleFormSubmit={handleOUEdit}
        initialValues={OUToBeEdited.current}
      >
        <OperatingUnitForm isEdit={true} />
      </ModalForm>
    </>
  );
};

export default OperatingUnitsList;
