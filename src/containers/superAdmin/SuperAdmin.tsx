import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import {
  deleteSuperAdmin,
  fetchSuperAdmin,
  fetchSuperAdminsRequest,
  updateSuperAdmin
} from '../../store/superAdmin/actions';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import {
  superAdminsCountSelector,
  superAdminsLoadingSelector,
  superAdminsSelector
} from '../../store/superAdmin/selectors';
import { ISuperAdminFormValues, ISuperAdminUser } from '../../store/superAdmin/types';
import { PROTECTED_ROUTES } from '../../constants/route';
import { History } from 'history';
import Modal from '../../components/modal/ModalForm';
import EditSuperAdminForm from './EditSuperAdminForm';
import { timezoneListSelector } from '../../store/user/selectors';
import Loader from '../../components/loader/Loader';

interface IRouteProps {
  history: History;
}

const SuperAdmin = (props: IRouteProps): React.ReactElement => {
  const dispatch = useDispatch();
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const listCount = useSelector(superAdminsCountSelector);
  const superAdmins = useSelector(superAdminsSelector);
  const loading = useSelector(superAdminsLoadingSelector);
  const [isOpenAdminModal, setIsOpenAdminModal] = useState(false);
  const [adminInitialValues, setAdminInitialValues] = useState({} as ISuperAdminFormValues);
  const timezoneList = useSelector(timezoneListSelector);
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * To get the list of super admins
   */
  const getSuperAdminList = useCallback(
    (pageNo: number, limit: number, searchString: string = searchTerm) => {
      dispatch(
        fetchSuperAdminsRequest({
          pageNo: pageNo - APPCONSTANTS.INITIAL_PAGE,
          limit,
          search: searchString,
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SUPERADMIN_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, searchTerm]
  );

  useEffect(() => {
    getSuperAdminList(page, rowsPerPage, searchTerm);
  }, [dispatch, getSuperAdminList, searchTerm, rowsPerPage, page]);

  const handlePageChange = (pageNo: number, limit: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(limit);
  };

  /**
   * To delete super admin on submit
   */
  const handleAdminDeleteClick = useCallback(
    (values: { data: ISuperAdminUser; index: number }) => {
      dispatch(
        deleteSuperAdmin({
          data: { _id: values.data._id, is_deleted: true },
          successCb: () => {
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SUPER_ADMIN_DELETE_SUCCESS);
            getSuperAdminList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          },
          failureCb: () => {
            toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.SUPER_ADMIN_DELETE_FAIL);
          }
        })
      );
    },
    [dispatch, getSuperAdminList, searchTerm, rowsPerPage]
  );

  /**
   * Handler to get super admin details
   */
  const fetchSuperAdminDetails = useCallback(
    (values: ISuperAdminUser) => {
      dispatch(
        fetchSuperAdmin({
          id: values._id,
          successCb,
          failureCb: () => {
            toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.SUPER_ADMIN_FETCH_FAIL);
          }
        })
      );
    },
    [dispatch]
  );

  const successCb = (data: ISuperAdminFormValues) => {
    data.is_report_admin = data.is_report_admin ? APPCONSTANTS.YES : APPCONSTANTS.NO;
    setAdminInitialValues(data);
  };

  /**
   * Handler to open super admin edit modal
   * @param values
   */
  const openEditModal = (values: ISuperAdminUser) => {
    fetchSuperAdminDetails(values);
    setIsOpenAdminModal(true);
  };

  /**
   * Handler for modal cancel
   */
  const handleCancelClick = () => {
    setIsOpenAdminModal(false);
    setAdminInitialValues({} as ISuperAdminFormValues);
  };

  /**
   * Handler to open super admin add modal
   */
  const openSuperAdminAddModal = () => {
    props.history.push(PROTECTED_ROUTES.createSuperAdmin);
  };

  /**
   * Handler for edit admin form submit.
   * @param values
   */
  const handleAdminSubmit = useCallback(
    (values: ISuperAdminFormValues) => {
      values.is_report_admin = values.is_report_admin === APPCONSTANTS.YES;
      dispatch(
        updateSuperAdmin({
          data: values,
          successCb: () => {
            setIsOpenAdminModal(false);
            setPage(APPCONSTANTS.INITIAL_PAGE);
            getSuperAdminList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
            toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SUPER_ADMIN_UPDATE_SUCCESS);
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.ERROR, e.message || APPCONSTANTS.SUPER_ADMIN_UPDATE_FAIL);
            }
          }
        })
      );
    },
    [dispatch, getSuperAdminList, searchTerm, rowsPerPage]
  );

  const handleSearch = useCallback(
    (search: string = searchTerm) => {
      setPage(APPCONSTANTS.INITIAL_PAGE);
      setSearchTerm(search);
    },
    [searchTerm]
  );

  const columnDefs = useMemo(
    () => [
      {
        id: 1,
        name: 'name',
        label: 'Name',
        cellFormatter: (user: ISuperAdminUser) => `${user.first_name} ${user.last_name}`
      },
      {
        id: 2,
        name: 'email',
        label: 'Email ID'
      },
      {
        id: 3,
        name: 'phone_number',
        label: 'Phone Number'
      }
    ],
    []
  );

  return (
    <div className='row g-dot625'>
      <div className='col-12'>
        <DetailCard
          header='Super Admin List'
          buttonLabel='Add Super Admin'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openSuperAdminAddModal}
        >
          <CustomTable
            loading={loading}
            rowData={superAdmins}
            columnsDef={columnDefs}
            isEdit={true}
            isDelete={true}
            page={page}
            rowsPerPage={rowsPerPage}
            count={listCount}
            handlePageChange={handlePageChange}
            onRowEdit={openEditModal}
            onDeleteClick={handleAdminDeleteClick}
            confirmationTitle={APPCONSTANTS.SUPER_ADMIN_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.SUPER_ADMIN_DELETE_TITLE}
          />
        </DetailCard>
        <Modal
          show={isOpenAdminModal}
          title={'Edit Super Admin Details'}
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCancelClick}
          handleFormSubmit={handleAdminSubmit}
          initialValues={adminInitialValues}
        >
          <>
            {loading && <Loader />}
            <EditSuperAdminForm timezoneList={timezoneList} />
          </>
        </Modal>
      </div>
    </div>
  );
};

export default SuperAdmin;
