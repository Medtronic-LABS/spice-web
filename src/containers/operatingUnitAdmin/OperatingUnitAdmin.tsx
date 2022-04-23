import Modal from '../../components/modal/ModalForm';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import {
  clearOperatingUnitAdminList,
  deleteOperatingUnitAdminReq,
  fetchOperatingUnitAdminRequest,
  updateOperatingUnitAdminReq
} from '../../store/operatingUnit/actions';
import {
  operatingUnitAdminListSelector,
  operatingUnitCountSelector,
  operatingUnitLoadingSelector
} from '../../store/operatingUnit/selectors';
import { IOpeatingUnitAdminFormvalue, IOperatingUnitAdmin } from '../../store/operatingUnit/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import UserForm from '../../components/userForm/UserForm';
import arrayMutators from 'final-form-arrays';
import { fetchUserByIdReq } from '../../store/user/actions';
import Loader from '../../components/loader/Loader';
import { countryIdSelector } from '../../store/user/selectors';
import sessionStorageServices from '../../global/sessionStorageServices';

const OperatingUnitAdmin = (): React.ReactElement => {
  const dispatch = useDispatch();
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const listCount = useSelector(operatingUnitCountSelector);
  const loading = useSelector(operatingUnitLoadingSelector);
  const operatingUnitAdmins = useSelector(operatingUnitAdminListSelector);
  const [isOpenAdminModal, setIsOpenAdminModal] = useState(false);
  const { tenantId }: { regionId: string; tenantId: string } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const operatingUnitAdminToBeEdited = useRef<IOperatingUnitAdmin | {}>({});
  const countryId = useSelector(countryIdSelector);

  /**
   * To get list of operating unit admins for provided limit
   */
  const getOperatingUnitAdminList = useCallback(
    (pageNo: number, limit: number, searchString: string = searchTerm) => {
      dispatch(
        fetchOperatingUnitAdminRequest({
          payload: {
            skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * limit,
            limit,
            tenant_id: tenantId,
            searchName: searchString
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_ADMIN_FETCH_ERROR))
        })
      );
    },
    [dispatch, searchTerm, tenantId]
  );

  useEffect(() => {
    getOperatingUnitAdminList(page, rowsPerPage, searchTerm);
  }, [dispatch, getOperatingUnitAdminList, page, searchTerm, rowsPerPage]);

  /**
   * To remove OU Admin list cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearOperatingUnitAdminList());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback(
    (search: string = searchTerm) => {
      setPage(APPCONSTANTS.INITIAL_PAGE);
      setSearchTerm(search);
    },
    [searchTerm]
  );

  const handlePageChange = (pageNo: number, limit: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(limit);
  };

  /**
   * To delete operating unit admin on submit
   */
  const handleAdminDeleteClick = useCallback(
    (values: { data: IOperatingUnitAdmin }) => {
      dispatch(
        deleteOperatingUnitAdminReq({
          payload: { tenant_id: values.data.tenant_id, _id: values.data._id },
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_SUCCESS);
            getOperatingUnitAdminList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          },
          failureCb: (e) => {
            toastCenter.error(
              ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_FAIL)
            );
          }
        })
      );
    },
    [dispatch, getOperatingUnitAdminList, searchTerm, rowsPerPage]
  );

  const openEditModal = useCallback(
    ({ _id, tenant_id }: IOperatingUnitAdmin) => {
      dispatch(
        fetchUserByIdReq({
          payload: { _id, tenant_id },
          successCb: (payload) => {
            payload.country = { country_code: payload?.country_code || '' };
            operatingUnitAdminToBeEdited.current = payload;
            setIsOpenAdminModal(true);
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_FAIL))
        })
      );
    },
    [dispatch]
  );

  const editModalRender = (form: any) => {
    return (
      <UserForm
        form={form}
        initialEditValue={operatingUnitAdminToBeEdited.current}
        disableOptions={true}
        isEdit={true}
      />
    );
  };

  /**
   * Handler for edit admin form submit.
   * @param data
   */
  const handleAdminSubmit = useCallback(
    ({ users }: { users: IOpeatingUnitAdminFormvalue[] }) => {
      const admin: any = users[0];
      admin.username = admin.email;
      admin.country_code = admin.country.country_code;
      admin.country = countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID);
      dispatch(
        updateOperatingUnitAdminReq({
          payload: admin as IOpeatingUnitAdminFormvalue,
          successCb: () => {
            setIsOpenAdminModal(false);
            setPage(APPCONSTANTS.INITIAL_PAGE);
            getOperatingUnitAdminList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_SUCCESS);
          },
          failureCb: (e) =>
            toastCenter.error(
              ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.OPERATING_UNIT_ADMIN_UPDATE_FAIL)
            )
        })
      );
    },
    [countryId, dispatch, getOperatingUnitAdminList, rowsPerPage, searchTerm]
  );

  const columnDefs = useMemo(
    () => [
      {
        id: 1,
        name: 'name',
        label: 'Name',
        cellFormatter: (user: IOperatingUnitAdmin) => `${user.first_name} ${user.last_name}`
      },
      {
        id: 2,
        name: 'email',
        label: 'Email ID'
      },
      {
        id: 3,
        name: 'model_org_Name',
        label: 'Operating Unit'
      },
      {
        id: 4,
        name: 'phone_number',
        label: 'Phone Number',
        cellFormatter: (user: IOperatingUnitAdmin) => `+${user.country_code} ${user.phone_number}`
      }
    ],
    []
  );

  return (
    <>
      {loading && <Loader />}
      <div className='row g-0dot625'>
        <div className='col-12'>
          <DetailCard
            header='Operating Unit Admin'
            isSearch={true}
            onSearch={handleSearch}
            searchPlaceholder={APPCONSTANTS.SEARCH_BY_NAME_EMAIL}
          >
            <CustomTable
              rowData={operatingUnitAdmins}
              columnsDef={columnDefs}
              isEdit={true}
              isDelete={true}
              page={page}
              rowsPerPage={rowsPerPage}
              count={listCount}
              handlePageChange={handlePageChange}
              onRowEdit={openEditModal}
              onDeleteClick={handleAdminDeleteClick}
              confirmationTitle={APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.OPERATING_UNIT_ADMIN_DELETE_TITLE}
            />
          </DetailCard>
          <Modal
            show={isOpenAdminModal}
            title={'Edit Operating Unit Admin'}
            cancelText='Cancel'
            submitText='Submit'
            handleCancel={() => setIsOpenAdminModal(false)}
            handleFormSubmit={handleAdminSubmit}
            mutators={arrayMutators}
            initialValues={{ users: operatingUnitAdminToBeEdited.current }}
            render={editModalRender}
          />
        </div>
      </div>
    </>
  );
};

export default OperatingUnitAdmin;
