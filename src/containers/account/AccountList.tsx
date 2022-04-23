import React, { useCallback, useState, useEffect, useRef } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import {
  clearAccountDetails,
  clearAccounts,
  decactivateAccountReq,
  fetchAccountDetailReq,
  fetchAccountsRequest,
  setAccountDetails,
  updateAccountDetail
} from '../../store/account/actions';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { accountsLoadingSelector, getAccountsSelector, accountsCountSelector } from '../../store/account/selectors';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import {
  IAccount,
  IAccountDeactivateFormValues,
  IAccountDetail,
  IDeactivateReqPayload
} from '../../store/account/types';
import Modal from '../../components/modal/ModalForm';
import AccountForm from '../createAccount/AccountForm';
import sessionStorageServices from '../../global/sessionStorageServices';
import Deactivation from '../../components/deactivate/Deactivation';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IDispatchProps {
  decactivateAccountReq: (payload: IDeactivateReqPayload) => void;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Shows the account list
 * @returns {React.ReactElement}
 */
const AccountList = (props: IMatchProps & IDispatchProps): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setrowsPerPage] = useState(10);
  const dispatch = useDispatch();
  const loading = useSelector(accountsLoadingSelector);
  const accountList = useSelector(getAccountsSelector);
  const accountsCount = useSelector(accountsCountSelector);
  const [isOpenAccountModal, setOpenAccountModal] = useState(false);
  const [isOpenDeactivateModal, setOpenDeactivateModal] = useState(false);
  const accountToBeEdited = useRef<IAccountDetail>({} as IAccountDetail);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDetails = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchAccountsRequest({
          tenantId: props.match.params.tenantId,
          skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
          limit: rowPerPage,
          isActive: true,
          search: searchString,
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR))
        })
      );
    },
    [dispatch, props.match.params.tenantId, searchTerm]
  );

  useEffect(() => {
    fetchDetails(page, rowsPerPage, searchTerm);
  }, [dispatch, fetchDetails, props.match.params.tenantId, page, rowsPerPage, searchTerm]);

  /**
   * To remove Account List cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearAccounts());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  };

  const openAddModal = () => {
    props.history.push(
      PROTECTED_ROUTES.createAccountByRegion
        .replace(':regionId', props.match.params.regionId)
        .replace(':tenantId', props.match.params.tenantId)
    );
  };

  const handlePageChange = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setrowsPerPage(rowPerPage);
  };

  const handleRowClick = (data: Partial<IAccount>) => {
    dispatch(clearAccountDetails());
    dispatch(setAccountDetails(data));
    props.history.push(
      PROTECTED_ROUTES.accountSummary
        .replace(':accountId', data._id as string)
        .replace(':tenantId', data.tenant_id as string)
    );
  };

  /**
   * Handle for modal cancel
   */
  const handleCancelClick = () => {
    setOpenAccountModal(false);
    setOpenDeactivateModal(false);
  };

  const openAccountEditModal = (value: IAccountDetail) => {
    dispatch(
      fetchAccountDetailReq({
        tenantId: value.tenant_id,
        _id: value._id,
        is_user_not_required: true,
        successCb: (accountData) => {
          accountToBeEdited.current = accountData;
          setOpenAccountModal(true);
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_UPDATE_FAIL))
      })
    );
  };

  /**
   * Handler for account edit form submit.
   * @param values
   */
  const handleAccountFormSubmit = (values?: IAccountDetail) => {
    const data = JSON.parse(JSON.stringify(values));
    data.account.max_no_of_users = data.account.max_no_of_users ? Number(data.account.max_no_of_users) : 0;
    data.account.country = sessionStorageServices.getItem(APPCONSTANTS.FORM_ID);
    delete data.account.users;
    dispatch(
      updateAccountDetail({
        data: data.account,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_UPDATE_SUCCESS);
          fetchDetails(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          handleCancelClick();
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_UPDATE_FAIL))
      })
    );
  };

  const showDeactivateModal = () => {
    setOpenDeactivateModal(true);
  };

  const handleDeactivate = (values: IAccountDeactivateFormValues) => {
    const status = values.status.value;
    const { reason } = values;
    dispatch(
      decactivateAccountReq({
        data: { tenant_id: accountToBeEdited.current.tenant_id, status, reason },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_DEACTIVATE_SUCCESS);
          props.history.push(
            PROTECTED_ROUTES.accountByRegion
              .replace(':regionId', sessionStorageServices.getItem(APPCONSTANTS.FORM_ID))
              .replace(':tenantId', sessionStorageServices.getItem(APPCONSTANTS.ID))
          );
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_DEACTIVATE_FAIL))
      })
    );
  };

  const formatUsers = (accounts: IAccount) => {
    return accounts.max_no_of_users || '--';
  };

  const editModalRender = (form: any) => {
    return isOpenDeactivateModal ? <Deactivation formName='account' /> : <AccountForm form={form} />;
  };

  return (
    <>
      {loading && <Loader />}
      <div className={`${styles.accountContainer} row g-0dot625`}>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Account'
            header='Account'
            isSearch={true}
            onSearch={handleSearch}
            onButtonClick={openAddModal}
          >
            <CustomTable
              rowData={accountList}
              columnsDef={[
                {
                  id: 1,
                  name: 'name',
                  label: 'Name',
                  width: '300px'
                },
                {
                  id: 2,
                  name: 'max_no_of_users',
                  label: 'Maximum No. of Users',
                  width: '300px',
                  cellFormatter: formatUsers
                }
              ]}
              isEdit={true}
              isDelete={false}
              page={accountsCount > 10 ? page : 0}
              rowsPerPage={rowsPerPage}
              count={accountsCount}
              onRowEdit={openAccountEditModal}
              handlePageChange={handlePageChange}
              isRowEdit={true}
              handleRowClick={handleRowClick}
            />
          </DetailCard>
        </div>
        <Modal
          show={isOpenAccountModal}
          title={isOpenDeactivateModal ? 'Deactivate Account' : 'Edit Account'}
          cancelText='Cancel'
          submitText='Submit'
          handleCancel={handleCancelClick}
          handleFormSubmit={!isOpenDeactivateModal ? handleAccountFormSubmit : handleDeactivate}
          initialValues={!isOpenDeactivateModal ? { account: accountToBeEdited.current } : {}}
          deactivateLabel={!isOpenDeactivateModal ? 'Deactivate Account' : ''}
          handleDeactivate={showDeactivateModal}
          isDeactivateModal={isOpenDeactivateModal}
          render={editModalRender}
        />
      </div>
    </>
  );
};

export default AccountList;
