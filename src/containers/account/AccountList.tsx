import React, { useCallback, useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { decactivateAccountReq, fetchAccountsRequest, updateAccountDetail } from '../../store/account/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { accountsLoadingSelector, getAccountsSelector, accountsCountSelector } from '../../store/account/selectors';
import Loader from '../../components/loader/Loader';
import ERRORS from '../../constants/error';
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
import Deactivation from '../../components/deactivate/Deactivate';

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
  const [page, setPage] = useState(1);
  const [rowsPerPage, setrowsPerPage] = useState(10);
  const dispatch = useDispatch();
  const loading = useSelector(accountsLoadingSelector);
  const accountList = useSelector(getAccountsSelector);
  const accountsCount = useSelector(accountsCountSelector);
  const [isOpenAccountModal, setOpenAccountModal] = useState(false);
  const [isOpenDeactivateModal, setOpenDeactivateModal] = useState(false);
  const [accountInitialValues, setAccountInitialValues] = useState({} as IAccountDetail);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.tenantId,
        skip: 0,
        limit: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
        isActive: true,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch, props.match.params.tenantId]);

  const handleSearch = (search: string) => {
    setSearchTerm(search);
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.tenantId,
        skip: 0,
        limit: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
        search,
        isActive: true,
        failureCb: (e) => {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SEARCH_ACCOUNT_ERROR);
        }
      })
    );
  };

  const openAddModal = () => {
    props.history.push(
      PROTECTED_ROUTES.createAccountByRegion
        .replace(':regionId', props.match.params.regionId)
        .replace(':tenantId', props.match.params.tenantId)
    );
  };

  const handlePage = (pageNo: number, rowPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setrowsPerPage(rowPerPage);
    dispatch(
      fetchAccountsRequest({
        tenantId: props.match.params.tenantId,
        skip: (pageNo - 1) * rowPerPage,
        limit: rowPerPage,
        isActive: true,
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
          }
        }
      })
    );
  };

  const handleRowClick = (data: any) => {
    props.history.push(
      PROTECTED_ROUTES.accountSummary.replace(':accountId', data._id).replace(':tenantId', data.tenant_id)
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
    value.isRestrict = value.is_users_restricted ? APPCONSTANTS.YES : APPCONSTANTS.NO;
    setAccountInitialValues(value);
    setOpenAccountModal(true);
  };

  const fetchList = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchAccountsRequest({
          tenantId: props.match.params.tenantId,
          skip: (pageNo - 1) * rowPerPage,
          limit: rowPerPage,
          isActive: true,
          search: searchString,
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, props.match.params.tenantId, searchTerm]
  );

  /**
   * Handler for account edit form submit.
   * @param values
   */
  const handleAccountFormSubmit = (values?: IAccountDetail) => {
    const tenantId = props.match.params.tenantId;
    const data = JSON.parse(JSON.stringify(values));
    data.account.is_users_restricted = data.account.isRestrict === APPCONSTANTS.YES;
    data.account.max_no_of_users = data.account.is_users_restricted ? Number(data.account.max_no_of_users) : 0;
    data.account.tenant_id = tenantId;
    data.account.country = sessionStorageServices.getItem(APPCONSTANTS.FORM_ID);
    delete data.account.users;
    dispatch(
      updateAccountDetail({
        data: data.account,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_UPDATE_SUCCESS);
          fetchList(1, rowsPerPage, searchTerm);
          handleCancelClick();
        },
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e?.message || APPCONSTANTS.ACCOUNT_UPDATE_FAIL);
          }
        }
      })
    );
  };

  const showDeactivateModal = () => {
    setOpenDeactivateModal(true);
  };

  const handleDeactivate = (values: IAccountDeactivateFormValues) => {
    const reason = values.reason.value;
    const { reason_details } = values;
    dispatch(
      decactivateAccountReq({
        data: { tenant_id: accountInitialValues.tenant_id, reason, reason_details },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_DEACTIVATE_SUCCESS);
          props.history.push(
            PROTECTED_ROUTES.accountByRegion
              .replace(':regionId', sessionStorageServices.getItem(APPCONSTANTS.FORM_ID))
              .replace(':tenantId', sessionStorageServices.getItem(APPCONSTANTS.REGION_ID))
          );
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_DEACTIVATE_FAIL);
        }
      })
    );
  };

  return (
    <div className={`${styles.accountContainer} row g-dot625`}>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Account'
          header='Account/s'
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
                width: '200px'
              },
              { id: 2, name: 'email', label: 'Email ID', width: '220px' },
              {
                id: 3,
                name: 'is_users_restricted',
                label: 'User Restricted',
                width: '120px',
                cellFormatter: (account: IAccount) => (account.is_users_restricted ? APPCONSTANTS.YES : APPCONSTANTS.NO)
              }
            ]}
            isEdit={true}
            isDelete={false}
            page={accountsCount > 10 ? page : 0}
            rowsPerPage={rowsPerPage}
            count={accountsCount}
            onRowEdit={openAccountEditModal}
            handlePageChange={handlePage}
            isRowEdit={true}
            handleRowClick={handleRowClick}
          />
        </DetailCard>
      </div>
      <Modal
        show={isOpenAccountModal}
        title={isOpenDeactivateModal ? 'Deactivate Account' : 'Edit Account Details'}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={handleCancelClick}
        handleFormSubmit={!isOpenDeactivateModal ? handleAccountFormSubmit : handleDeactivate}
        initialValues={!isOpenDeactivateModal ? { account: accountInitialValues } : {}}
        deactivateLabel={!isOpenDeactivateModal ? 'Deactivate Account' : ''}
        handleDeactivate={showDeactivateModal}
        isDeactivateModal={isOpenDeactivateModal}
      >
        {isOpenDeactivateModal ? <Deactivation formName='account' /> : <AccountForm />}
      </Modal>
    </div>
  );
};

export default AccountList;
