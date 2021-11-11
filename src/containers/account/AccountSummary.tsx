import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';

import styles from './Account.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { fetchAccountDetailReq } from '../../store/account/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import Loader from '../../components/loader/Loader';
import { IFetchAccountDetailReqPayload, IAccountAdmin, IAccount } from '../../store/account/types';
import { AppState } from '../../store/rootReducer';
import { ITimezone } from '../../store/user/types';

interface IMatchParams {
  accountId: string;
  tenantId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

interface IDispatchProps {
  fetchAccountDetailReq: (data: IFetchAccountDetailReqPayload) => void;
}

interface IStateProps {
  loading: boolean;
  account: IAccount;
  timezoneList: ITimezone[];
}

interface IAccountDetailState {
  isOpenAdminModal: boolean;
  isOpenAccountModal: boolean;
  adminInitialValues: IAccountAdmin;
  isAdd: boolean;
  isOpenDeactivaModal: boolean;
}

type Props = IMatchProps & IDispatchProps & IStateProps;
/**
 * Shows the account detail
 * Provides search feature in admin
 * Provides edit feature for admin and account basic detail
 */
class AccountSummary extends React.PureComponent<Props, IAccountDetailState> {
  constructor(props: Props) {
    super(props);
    this.state = {
      isOpenAdminModal: false,
      isOpenAccountModal: false,
      adminInitialValues: {} as IAccountAdmin,
      isAdd: false,
      isOpenDeactivaModal: false
    };
  }

  componentDidMount() {
    this.getAccountDetail();
  }

  public render() {
    const { loading, account } = this.props;
    return (
      <div className='row g-dot625'>
        {loading && <Loader />}
        <div className='col-12'>
          <DetailCard
            buttonLabel='Edit Account Details'
            isEdit={true}
            header='Account Summary'
            onButtonClick={this.openAccountEditModal}
          >
            <div className='row gy-1 p-1dot25'>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Name</div>
                <div className={styles.value}>{account.name}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Account Email ID</div>
                <div className={styles.value}>{account.email}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Restricted the no. of users?</div>
                <div className={styles.value}>{account.is_users_restricted ? 'Yes' : 'No'}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Maximum No. of Users</div>
                <div className={styles.value}>{account.max_no_of_users}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Clinical Workflows</div>
                <div className={styles.value}>{'--'}</div>
              </div>
            </div>
          </DetailCard>
        </div>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Account Admin'
            header='Account Admins'
            isSearch={true}
            onSearch={this.handleSearch}
            onButtonClick={this.openAddModal}
          >
            <CustomTable
              rowData={account.users || []}
              columnsDef={[
                {
                  id: 1,
                  name: 'first_name',
                  label: 'Name',
                  width: '125px',
                  cellFormatter: this.formatName
                },
                { id: 2, name: 'email', label: 'Email ID', width: '220px' },
                {
                  id: 3,
                  name: 'gender',
                  label: 'Gender',
                  width: '110px'
                },
                {
                  id: 5,
                  name: 'phone_number',
                  label: 'Contact Number',
                  width: '140px',
                  cellFormatter: this.formatPhone
                }
              ]}
              isEdit={true}
              isDelete={true}
              onRowEdit={this.openEditModal}
              confirmationTitle={APPCONSTANTS.ACCOUNT_ADMIN_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.ACCOUNT_ADMIN_DELETE_TITLE}
            />
          </DetailCard>
        </div>
      </div>
    );
  }

  /**
   * Loads the account detail
   */
  private getAccountDetail = (search?: string) => {
    const { tenantId, accountId } = this.props.match.params;

    this.props.fetchAccountDetailReq({
      tenantId,
      _id: accountId,
      searchParams: search,
      failureCb: (e) => {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_DETAIL_FETCH_ERROR);
      }
    });
  };

  /**
   * Handler for search account admin
   * @param search search string
   */
  private handleSearch = (search: string) => {
    this.getAccountDetail(search);
  };

  /**
   * Generates the full name using first name and last name
   * @param user
   * @returns
   */
  private formatName = (user: IAccountAdmin) => {
    return `${user.first_name} ${user.last_name}`;
  };

  /**
   * Formats the phone number with country code
   * @param user
   * @returns
   */
  private formatPhone = (user: IAccountAdmin) => {
    return `+${user.country_code} ${user.phone_number}`;
  };

  /**
   * Handler to open account admin edit modal
   * @param values
   */
  private openEditModal = (values: IAccountAdmin) => {
    this.setState({ isOpenAdminModal: true, adminInitialValues: values });
  };

  /**
   * Handler to open account edit modal with prepopulated values
   */
  private openAccountEditModal = () => {
    this.setState({ isOpenAccountModal: true });
  };

  /**
   * Handle for modal cancel
   */
  private handleCancelClick = () => {
    this.setState({
      isOpenAdminModal: false,
      isOpenAccountModal: false,
      adminInitialValues: {} as IAccountAdmin,
      isOpenDeactivaModal: false
    });
  };

  /**
   * Handler for admin create modal
   */
  private openAddModal = () => {
    this.setState({
      isOpenAdminModal: true,
      isAdd: true,
      adminInitialValues: {} as IAccountAdmin
    });
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.account.loading,
  timezoneList: state.user.timezoneList,
  account: state.account.account
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  fetchAccountDetailReq: (data: IFetchAccountDetailReqPayload) => dispatch(fetchAccountDetailReq(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(AccountSummary);
