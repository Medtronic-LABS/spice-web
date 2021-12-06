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
  fetchOperatingUnitByIdReq,
  fetchOperatingUnitListRequest,
  updateOperatingUnitReq
} from '../../store/operatingUnit/actions';
import ERRORS from '../../constants/error';
import toastCenter from '../../utils/toastCenter';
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
  address: string;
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
    fetchList(page, rowsPerPage);
  }, [dispatch, fetchList, page, rowsPerPage]);

  const handleSearch = useCallback((search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  }, []);

  const openAddOperatingUnit = useCallback(() => {
    const pathname = regionId ? PROTECTED_ROUTES.createOuByRegion : PROTECTED_ROUTES.createOuByAccount;
    history.push(
      pathname.replace(':regionId', regionId).replace(':accountId', accountId).replace(':tenantId', tenantId)
    );
  }, [history, regionId, accountId, tenantId]);

  const handlePageChange = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(rowPerPage);
  };

  const [showOuEditModal, setShowOuEditModal] = useState(false);
  const ouToBeEdited = useRef<IOperatingUnitFormValue | {}>({});
  const openOuEditModal = useCallback(
    ({ _id, tenant_id }: IOperatingUnitDetail) => {
      dispatch(
        fetchOperatingUnitByIdReq({
          payload: { _id, tenant_id },
          successCb: (payload: IOperatingUnitDetail) => {
            ouToBeEdited.current = payload;
            setShowOuEditModal(true);
          },
          failureCb: () => {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL);
          }
        })
      );
    },
    [dispatch]
  );
  const handleOuEdit = ({
    name,
    address,
    accounts,
    tenant_id,
    _id,
    email,
    contact_manager_name,
    contact_mobile_number
  }: IOperatingUnitDetail) => {
    dispatch(
      updateOperatingUnitReq({
        payload: {
          name,
          email,
          address,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
          accounts: accounts?._id,
          contact_manager_name,
          contact_mobile_number,
          parent_organization_id: tenant_id,
          _id,
          tenant_id
        },
        successCb: () => {
          setShowOuEditModal(false);
          setPage(APPCONSTANTS.INITIAL_PAGE);
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_UPDATE_SUCCESS);
        },
        failureCb: (e: Error) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message || APPCONSTANTS.OPERATING_UNIT_UPDATE_FAIL);
          }
        }
      })
    );
  };

  const handleRowClick = ({ _id, tenant_id }: IOperatingUnitList) => {
    history.push(PROTECTED_ROUTES.ouSummary.replace(':ouId', _id).replace(':tenantId', tenant_id));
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
              handlePageChange={handlePageChange}
              isRowEdit={true}
              onRowEdit={openOuEditModal}
              handleRowClick={handleRowClick as any}
              confirmationTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.OPERATING_UNIT_DELETE_TITLE}
            />
          </DetailCard>
        </div>
      </div>
      <ModalForm
        title='Edit Operating Unit Details'
        cancelText='Cancel'
        submitText='Submit'
        show={showOuEditModal}
        handleCancel={() => setShowOuEditModal(false)}
        handleFormSubmit={handleOuEdit}
        initialValues={ouToBeEdited.current}
      >
        <OperatingUnitForm isEdit={true} />
      </ModalForm>
    </>
  );
};

export default OperatingUnitsList;
