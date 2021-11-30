import { FormApi, Tools } from 'final-form';
import React from 'react';
import { RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';

import OperatingUnitForm from '../../components/operatingUnitForm/OperatingUnitForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import { AppState } from '../../store/rootReducer';
import HomeIcon from '../../assets/images/home.svg';
import OuFormIcon from '../../assets/images/info-grey.svg';
import OuAdminFormIcon from '../../assets/images/avatar-o.svg';
import Loader from '../../components/loader/Loader';
import UserForm, { IUserFormValues } from '../../components/userForm/UserForm';
import { createOperatingUnitRequest } from '../../store/operatingUnit/actions';
import { ICreateOperatingUnitRequest } from '../../store/operatingUnit/types';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import ERRORS from '../../constants/error';
import { IAccountOption } from '../../store/account/types';
import { roleType } from '../../store/user/types';
import sessionStorageServices from '../../global/sessionStorageServices';

export interface IOuFormValues {
  operatingUnit: {
    name: string;
    email: string;
    address: string;
    county: string;
    contact_manager_name: string;
    contact_mobile_number: string;
    accounts?: IAccountOption;
  };
  users: IUserFormValues[];
}
interface IStateProps {
  loading: boolean;
  countryId: string;
  role: roleType;
}

interface IDispatchProps {
  createOperatingUnit: (data: Omit<ICreateOperatingUnitRequest, 'type'>) => void;
}

type Props = IStateProps &
  IDispatchProps &
  RouteComponentProps<{ regionId: string; tenantId: string; accountId: string }>;

/**
 * Renders the form for Operating Unit creation
 */
class CreateOperatingUnit extends React.Component<Props> {
  private formInstance?: FormApi<IOuFormValues>;
  public render() {
    const { loading } = this.props;
    return (
      <div className='mh-100'>
        {loading && <Loader />}
        <div className='mx-auto px-1 pt-1dot875 pb-3dot125'>
          <div className='page-title d-flex align-items-center'>
            <Link
              className='home-icon d-flex align-items-center justify-content-center me-dot75 lh-0'
              to={PROTECTED_ROUTES.ouDashboard}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Create Operating Unit
          </div>
          <div className='px-sm-2dot25 px-0 py-1dot375'>
            <Form
              onSubmit={this.onSubmit}
              mutators={{
                ...arrayMutators,
                resetFields: this.resetFields
              }}
              render={({ handleSubmit, form }: FormRenderProps<IOuFormValues>) => {
                this.formInstance = form;
                return (
                  <form onSubmit={handleSubmit}>
                    <div className='row g-1dot25'>
                      <div className='col-lg-6 col-12'>
                        <FormContainer label='Basic Details' icon={OuFormIcon}>
                          <OperatingUnitForm form={this.formInstance} nestingKey='operatingUnit' />
                        </FormContainer>
                      </div>
                      <div className='col-lg-6 col-12'>
                        <FormContainer label='Operating Unit Admin' icon={OuAdminFormIcon}>
                          <UserForm form={this.formInstance} />
                        </FormContainer>
                      </div>
                    </div>
                    <div className='col-12 mt-1dot25 d-flex'>
                      <button
                        type='button'
                        className='btn secondary-btn me-dot625 px-1dot125 ms-auto'
                        onClick={this.navigateBack}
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
  private resetFields = ([subStrOfKey]: [string], state: any, utils: Tools<IOuFormValues>) => {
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
   * Handler for navigating back
   */
  private navigateBack = () => {
    const { role } = this.props;
    const { accountId, tenantId, regionId } = this.props.match.params;
    let redirectTo: string = '/';
    if (regionId && tenantId) {
      redirectTo = PROTECTED_ROUTES.ouByRegion.replace(':regionId', regionId).replace(':tenantId', tenantId);
    } else if (
      accountId &&
      tenantId &&
      (role.role === APPCONSTANTS.ROLES.REGION_ADMIN.role ||
        role.role === APPCONSTANTS.ROLES.SUPER_ADMIN.role ||
        role.role === APPCONSTANTS.ROLES.SUPER_USER.role)
    ) {
      redirectTo = PROTECTED_ROUTES.ouByAccount.replace(':accountId', accountId).replace(':tenantId', tenantId);
    } else {
      redirectTo = PROTECTED_ROUTES.ouDashboard;
    }
    this.props.history.push(redirectTo);
  };

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ operatingUnit: { accounts, ...operatingUnit }, users }: IOuFormValues) => {
    const { countryId } = this.props;
    const { accountId, tenantId } = this.props.match.params;
    this.props.createOperatingUnit({
      payload: {
        ...operatingUnit,
        users: users.map((user) => ({
          ...user,
          timezone: user.timezone?._id,
          username: user.email,
          tenant_id: (accountId ? tenantId : accounts?.tenant_id) as string
        })),
        // countryId is usually there in user reducer
        // But for super admin we set it in session storage with the key FORM_ID
        // when we navigating to region summary, so getting it from there
        county: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
        accounts: accounts?._id || accountId,
        parent_organization_id: (accountId ? tenantId : accounts?.tenant_id) as string,
        tenant_id: (accountId ? tenantId : accounts?.tenant_id) as string
      },
      successCb: () => {
        this.navigateBack();
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OU_CREATION_SUCCESS);
      },
      failureCb: (e: Error) => {
        if (e.message === ERRORS.NETWORK_ERROR.message) {
          toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
        } else {
          toastCenter.error(APPCONSTANTS.OOPS, e.message);
        }
      }
    });
  };
}

const mapStateToProps = (state: AppState): IStateProps => ({
  loading: state.operatingUnit.loading,
  countryId: state.user.user.countryId,
  role: state.user.user.role
});

const mapDispatchToProps = (dispatch: Dispatch): IDispatchProps => ({
  createOperatingUnit: (data: Omit<ICreateOperatingUnitRequest, 'type'>) => dispatch(createOperatingUnitRequest(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateOperatingUnit);
