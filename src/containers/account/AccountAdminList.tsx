import React, { useCallback, useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import {
  fetchAccountAdminsRequest,
  deleteAccountAdmin,
  updateAccountAdmin,
  clearAccountAdmin
} from '../../store/account/actions';
import { fetchUserByIdReq } from '../../store/user/actions';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { accountsLoadingSelector, accountsCountSelector, getAccountAdminSelector } from '../../store/account/selectors';
import Loader from '../../components/loader/Loader';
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
            tenant_id: props.match.params.tenantId,
            skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
            limit: rowPerPage,
            searchName: searchString
          },
          failureCb: (e) => {
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_ADMIN_FETCH_ERROR));
          }
        })
      );
    },
    [dispatch, props.match.params.tenantId, searchTerm]
  );
  useEffect(() => {
    fetchList(page, rowsPerPage, searchTerm);
  }, [dispatch, fetchList, props.match.params.tenantId, page, rowsPerPage, searchTerm]);

  /**
   * To remove Account Admin list cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearAccountAdmin());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          payload.country = { country_code: payload?.country_code || '' };
          accountAdminToBeEdited.current = payload;
          setOpenEditModal(true);
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_FAIL))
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
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_ADMIN_DELETE_FAIL))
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
    admin.country_code = admin.country.country_code;
    admin.country = countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID);
    dispatch(
      updateAccountAdmin({
        data: admin as IAccountAdmin,
        successCb: () => {
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_SUCCESS);
          handleCancelClick();
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_ADMIN_UPDATE_FAIL))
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
    return user.country_code ? '+ ' + user.country_code + ' ' + user.phone_number : user.phone_number;
  };

  const editModalRender = (form: any) => {
    return (
      <UserForm form={form} initialEditValue={accountAdminToBeEdited.current} disableOptions={true} isEdit={true} />
    );
  };

  return (
    <>
      {loading && <Loader />}
      <div className={`${styles.accountContainer} row g-0dot625`}>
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
    </>
  );
};

export default AccountAdminList;
