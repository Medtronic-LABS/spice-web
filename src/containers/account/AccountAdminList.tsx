import React, { useCallback, useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { fetchAccountAdminsRequest, deleteAccountAdmin, updateAccountAdmin } from '../../store/account/actions';
import { fetchUserByIdReq } from '../../store/user/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { accountsLoadingSelector, accountsCountSelector, getAccountAdminSelector } from '../../store/account/selectors';
import Loader from '../../components/loader/Loader';
import ERRORS from '../../constants/error';
import { IDeactivateReqPayload, IAccountAdmin, IAdminEditFormValues } from '../../store/account/types';
import Modal from '../../components/modal/ModalForm';
import arrayMutators from 'final-form-arrays';
import UserForm from '../../components/userForm/UserForm';
import sessionStorageServices from '../../global/sessionStorageServices';
import { countryIdSelector } from '../../store/user/selectors';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IDispatchProps {
  decactivateAccountReq: (payload: IDeactivateReqPayload) => void;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Shows the account admins list
 * @returns {React.ReactElement}
 */
const AccountAdminList = (props: IMatchProps & IDispatchProps): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setrowsPerPage] = useState(10);
  const dispatch = useDispatch();
  const loading = useSelector(accountsLoadingSelector);
  const accountAdminList = useSelector(getAccountAdminSelector);
  const accountadminsCount = useSelector(accountsCountSelector);
  const [isOpenEditModal, setOpenEditModal] = useState(false);
  const accountAdminToBeEdited = useRef<IAccountAdmin | {}>({});
  const countryId = useSelector(countryIdSelector);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchList = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchAccountAdminsRequest({
          data: {
            tenantId: props.match.params.tenantId,
            skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
            limit: rowPerPage,
            isActive: true,
            search: searchString
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_ADMIN_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, props.match.params.tenantId, searchTerm]
  );
  useEffect(() => {
    fetchList(page, rowsPerPage, searchTerm);
  }, [dispatch, fetchList, props.match.params.tenantId, page, rowsPerPage, searchTerm]);

  const handleSearch = (search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  };

  const handlePageChange = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setrowsPerPage(rowPerPage);
  };

  /**
   * Handle for modal cancel
   */
  const handleCancelClick = () => {
    setOpenEditModal(false);
  };

  /**
   * Handler to open account admin edit modal
   * @param values
   */
  const openEditModal = (values: IAccountAdmin) => {
    dispatch(
      fetchUserByIdReq({
        payload: { _id: values._id, tenant_id: values.tenant_id as string },
        successCb: (payload) => {
          accountAdminToBeEdited.current = payload;
          setOpenEditModal(true);
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_FAIL);
        }
      })
    );
  };

  /**
   * Handler for admin delete action
   * @param values
   */
  const handleAdminDeleteClick = (values: { data: IAdminEditFormValues; index: number }) => {
    dispatch(
      deleteAccountAdmin({
        data: { _id: values.data._id, tenant_id: values.data.tenant_id as string },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_ADMIN_DELETE_SUCCESS);
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_ADMIN_DELETE_FAIL);
        }
      })
    );
  };

  /**
   * Handler for add/edit admin form submit.
   * @param values
   */
  const handleAdminSubmit = ({ users }: { users: IAdminEditFormValues[] }) => {
    const admin: any = users[0];
    admin.username = admin.email;
    admin.country = countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID);
    const toasterCb = (status: string, message: string) => {
      if (status === APPCONSTANTS.SUCCESS) {
        toastCenter.success(status, message);
        handleCancelClick();
      } else {
        toastCenter.error(status, message);
      }
    };
    dispatch(
      updateAccountAdmin({
        data: admin as IAccountAdmin,
        successCb: () => {
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          toasterCb(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_SUCCESS);
        },
        failureCb: () => {
          toasterCb(APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_FAIL);
        }
      })
    );
  };

  /**
   * Generates the full name using first name and last name
   * @param user
   * @returns
   */
  const formatName = (user: IAccountAdmin) => {
    return `${user.first_name} ${user.last_name}`;
  };

  /**
   * Formats the phone number with country code
   * @param user
   * @returns
   */
  const formatPhone = (user: IAccountAdmin) => {
    const { country_code = '' } = (typeof user.country === 'string' ? user : user.country) || {};
    return `${country_code && `+${country_code}`} ${user.phone_number}`;
  };

  const editModalRender = (form: any) => {
    return (
      <UserForm form={form} initialEditValue={accountAdminToBeEdited.current} disableOptions={true} isEdit={true} />
    );
  };

  return (
    <div className={`${styles.accountContainer} row g-dot625`}>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          header='Account Admin'
          isSearch={true}
          searchPlaceholder={APPCONSTANTS.SEARCH_BY_NAME_EMAIL}
          onSearch={handleSearch}
        >
          <CustomTable
            rowData={accountAdminList}
            columnsDef={[
              {
                id: 1,
                name: 'first_name',
                label: 'Name',
                width: '125px',
                cellFormatter: formatName
              },
              { id: 2, name: 'email', label: 'Email ID', width: '220px' },
              {
                id: 3,
                name: 'model_org_Name',
                label: 'Account',
                width: '110px'
              },
              {
                id: 5,
                name: 'phone_number',
                label: 'Contact Number',
                width: '140px',
                cellFormatter: formatPhone
              }
            ]}
            isEdit={true}
            isDelete={true}
            page={accountadminsCount > 10 ? page : 0}
            rowsPerPage={rowsPerPage}
            count={accountadminsCount}
            onDeleteClick={handleAdminDeleteClick}
            onRowEdit={openEditModal}
            handlePageChange={handlePageChange}
            confirmationTitle={APPCONSTANTS.ACCOUNT_ADMIN_DELETE_CONFIRMATION}
            deleteTitle={APPCONSTANTS.ACCOUNT_ADMIN_DELETE_TITLE}
          />
        </DetailCard>
      </div>
      <Modal
        show={isOpenEditModal}
        title='Edit Account Admin'
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={handleCancelClick}
        handleFormSubmit={handleAdminSubmit}
        initialValues={{ users: accountAdminToBeEdited.current }}
        mutators={arrayMutators}
        render={editModalRender}
      />
    </div>
  );
};

export default AccountAdminList;
