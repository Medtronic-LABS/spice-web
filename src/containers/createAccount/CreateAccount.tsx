import { FormApi, Tools } from 'final-form';
import React from 'react';
import { History } from 'history';
import { Link, RouteComponentProps } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { Dispatch } from 'redux';
import { connect } from 'react-redux';

import AccountForm from './AccountForm';
import { IAccountAdminFormValues } from './AccountAdminForm';
import FormContainer from '../../components/formContainer/FormContainer';
import APPCONSTANTS from '../../constants/appConstants';
import ERRORS from '../../constants/error';
import { PROTECTED_ROUTES } from '../../constants/route';
import { AppState } from '../../store/rootReducer';
import { createAccountRequest } from '../../store/account/actions';
import { ICreateAccountRequestPayload } from '../../store/account/types';
import toastCenter from '../../utils/toastCenter';
import HomeIcon from '../../assets/images/home.svg';
import AccountFormIcon from '../../assets/images/info-grey.svg';
import AccountAdminFormIcon from '../../assets/images/avatar-o.svg';

import styles from './CreateAccount.module.scss';
import Loader from '../../components/loader/Loader';
import UserForm from '../../components/userForm/UserForm';

export interface IAccountFormValues {
  account: {
    name: string;
    phone_number: string;
    email: string;
    isRestrict: string;
    max_no_of_users: number;
    workflow: string[];
  };
  accountAdmins: IAccountAdminFormValues[];
}

interface IRouteProps {
  history: History;
}

interface IDispatchProps {
  createAccountRequest: (data: ICreateAccountRequestPayload) => void;
}

interface IStateProps {
  loading: boolean;
}

interface IRouteProps extends RouteComponentProps<{ regionId: string; tenantId: string }> {}
type Props = IStateProps & IDispatchProps & IRouteProps;

/**
 * Renders the form for account creation
 */
class CreateAccount extends React.PureComponent<Props> {
  private formInstance?: FormApi<IAccountFormValues>;
  public render() {
    const { loading } = this.props;
    return (
      <div className={styles.createAccountContainer}>
        {loading && <Loader />}
        <div className={`${styles.createAccountWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
          <div className='page-title d-flex align-items-center'>
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.regionDashboard}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Create Account
          </div>
          <div className='px-sm-2dot25 px-0 py-1dot375'>
            <Form
              onSubmit={this.onSubmit}
              mutators={{
                ...arrayMutators,
                resetFields: this.resetFields
              }}
              render={({ handleSubmit, form }: FormRenderProps<IAccountFormValues>) => {
                this.formInstance = form;
                return (
                  <form onSubmit={handleSubmit}>
                    <div className='row g-1dot25'>
                      <div className='col-lg-6 col-12'>
                        <FormContainer label='Basic Details' icon={AccountFormIcon}>
                          <AccountForm />
                        </FormContainer>
                      </div>
                      <div className='col-lg-6 col-12'>
                        <FormContainer label='Account Admin' icon={AccountAdminFormIcon}>
                          <UserForm form={this.formInstance} />
                        </FormContainer>
                      </div>
                    </div>
                    <div className='col-12 mt-1dot25 d-flex'>
                      <button
                        type='button'
                        className='btn secondary-btn me-dot625 px-1dot125 ms-auto'
                        onClick={this.onCancel}
                      >
                        Cancel
                      </button>
                      <button type='submit' className='btn primary-btn px-1dot75'>
                        Submit
                      </button>
                    </div>
                  </form>
                );
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  /**
   * Resets all the fields whose name contains given substring,
   * @param param0
   * @param state
   * @param utils
   */
  private resetFields = ([subStrOfKey]: [string], state: any, utils: Tools<IAccountFormValues>) => {
    try {
      Object.keys(state.fields).forEach((key: string) => {
        if (key.includes(subStrOfKey)) {
          utils.resetFieldState(key);
        }
      });
    } catch (e) {
      console.error('Error removing form', e);
    }
  };

  /**
   * Handler for form cancel
   */
  private onCancel = () => {
    this.props.history.push(
      PROTECTED_ROUTES.accountByRegion
        .replace(':regionId', this.props.match.params.regionId)
        .replace(':tenantId', this.props.match.params.tenantId)
    );
  };

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ account, accountAdmins }: IAccountFormValues) => {
    const { regionId, tenantId } = this.props.match.params;

    const data = {
      name: account.name,
      phone_number: account.phone_number,
      email: account.email,
      is_users_restricted: account.isRestrict === APPCONSTANTS.YES ? true : false,
      max_no_of_users: account.max_no_of_users ? Number(account.max_no_of_users) : 0,
      workfolws: account.workflow,
      country: regionId,
      parent_organization_id: tenantId,
      tenant_id: tenantId,
      users: accountAdmins.map((accountAdmin) => ({
        first_name: accountAdmin.first_name,
        last_name: accountAdmin.last_name,
        username: accountAdmin.email,
        email: accountAdmin.email,
        phone_number: accountAdmin.phone_number,
        timezone: accountAdmin.timezone._id,
        address: accountAdmin.address,
        gender: accountAdmin.gender,
        country: regionId
      }))
    };
    this.props.createAccountRequest({
      data,
      successCb: () => {
        this.props.history.push(
          PROTECTED_ROUTES.accountByRegion
            .replace(':regionId', this.props.match.params.regionId)
            .replace(':tenantId', this.props.match.params.tenantId)
        );
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_CREATION_SUCCESS);
      },
      failureCb: (e) => {
        if (e.message === ERRORS.NETWORK_ERROR.message) {
          toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
        } else {
          toastCenter.error(APPCONSTANTS.OOPS, e.message);
        }
      }
    });
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.account.loading
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  createAccountRequest: (data: ICreateAccountRequestPayload) => dispatch(createAccountRequest(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateAccount);
