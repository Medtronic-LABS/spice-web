import { FormApi, Tools } from 'final-form';
import React from 'react';
import { History } from 'history';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { Dispatch } from 'redux';
import { connect } from 'react-redux';

import AccountForm from './AccountForm';
import AccountAdminForm, { IAccountAdminFormValues } from './AccountAdminForm';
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

export interface IAccountFormValues {
  account: {
    name: string;
    phoneNumber: string;
    countryCode: string;
    email: string;
    isRestrict: string;
    max_number_of_users: number;
    workflow: string[];
  };
  accountAdmins: IAccountAdminFormValues[];
}

interface IRouteProps {
  history: History;
  formDataId: string;
}

interface IDispatchProps {
  createAccountRequest: (data: ICreateAccountRequestPayload) => void;
}

interface IStateProps {
  loading: boolean;
}

type Props = IStateProps & IDispatchProps & IRouteProps;

/**
 * Renders the form for account creation
 */
class CreateAccount extends React.PureComponent<Props> {
  private formInstance?: FormApi<IAccountFormValues>;
  public render() {
    return (
      <div className={styles.createAccountContainer}>
        <div className={`${styles.createAccountWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
          <div className='page-title d-flex align-items-center'>
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.regionLanding}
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
                          <AccountAdminForm form={this.formInstance} />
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
                        Create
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
    this.props.history.push(PROTECTED_ROUTES.regionLanding);
  };

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ account, accountAdmins }: IAccountFormValues) => {
    const data = {
      name: account.name,
      phone_number: account.phoneNumber,
      country_code: account.countryCode,
      email: account.email,
      is_restriction: account.isRestrict,
      num_of_users: account.max_number_of_users,
      workfolws: account.workflow,
      users: accountAdmins.map((accountAdmin) => ({
        first_name: accountAdmin.firstName,
        last_name: accountAdmin.lastName,
        username: accountAdmin.email,
        email: accountAdmin.email,
        country_code: accountAdmin.countryCode,
        phone_number: accountAdmin.phoneNumber,
        timezone: accountAdmin.timezone._id,
        address: accountAdmin.address,
        gender: accountAdmin.gender,
        country: this.props.formDataId
      }))
    };
    this.props.createAccountRequest({
      data,
      successCb: () => {
        this.props.history.push(PROTECTED_ROUTES.regionLanding);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_CREATION_SUCCESS);
      },
      failureCb: (e: { message: string | undefined }) => {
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
