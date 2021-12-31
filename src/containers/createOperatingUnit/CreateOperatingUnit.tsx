import { FormApi, Tools } from 'final-form';
import React from 'react';
import { RouteComponentProps } from 'react-router';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';

import OperatingUnitForm from '../../components/operatingUnitForm/OperatingUnitForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import { AppState } from '../../store/rootReducer';
import OuFormIcon from '../../assets/images/info-grey.svg';
import OuAdminFormIcon from '../../assets/images/avatar-o.svg';
import Loader from '../../components/loader/Loader';
import UserForm, { IUserFormValues } from '../../components/userForm/UserForm';
import { createOperatingUnitRequest } from '../../store/operatingUnit/actions';
import { ICreateOperatingUnitRequest } from '../../store/operatingUnit/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { IAccountOption } from '../../store/account/types';
import { roleType } from '../../store/user/types';
import sessionStorageServices from '../../global/sessionStorageServices';

export interface IOuFormValues {
  operatingUnit: {
    name: string;
    email: string;
    contact_manager_name: string;
    contact_phone_number: string;
    account?: IAccountOption;
  };
  users: IUserFormValues[];
}
interface IStateProps {
  loading: boolean;
  role: roleType;
  countryId?: string;
}

interface IDispatchProps {
  createOperatingUnit: (data: Omit<ICreateOperatingUnitRequest, 'type'>) => void;
}

interface ICreateOperatingUnitState {
  selectedAccountTenantId: string;
}

type Props = IStateProps &
  IDispatchProps &
  RouteComponentProps<{ regionId: string; tenantId: string; accountId: string }>;

/**
 * Renders the form for Operating Unit creation
 */
class CreateOperatingUnit extends React.Component<Props, ICreateOperatingUnitState> {
  public state = {
    selectedAccountTenantId: ''
  };
  private formInstance?: FormApi<IOuFormValues>;
  public componentDidMount() {
    this.formInstance?.subscribe(
      (formState) => {
        const nextAccoutTenantId = formState?.values?.operatingUnit?.account?.tenant_id || '';
        if (nextAccoutTenantId !== this.state.selectedAccountTenantId) {
          this.setState({ selectedAccountTenantId: nextAccoutTenantId });
        }
      },
      { values: true }
    );
  }
  public render() {
    const { loading } = this.props;
    const { selectedAccountTenantId } = this.state;
    return (
      <>
        {loading && <Loader />}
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
                    <FormContainer label='Operating Unit Details' icon={OuFormIcon}>
                      <OperatingUnitForm form={this.formInstance} nestingKey='operatingUnit' />
                    </FormContainer>
                  </div>
                  <div className='col-lg-6 col-12'>
                    <FormContainer label='Operating Unit Admin' icon={OuAdminFormIcon}>
                      <UserForm
                        form={this.formInstance}
                        parentOrgId={selectedAccountTenantId}
                        entityName='operatingunit'
                        enableAutopupulate={true}
                      />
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
      </>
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
      (role === APPCONSTANTS.ROLES.REGION_ADMIN ||
        role === APPCONSTANTS.ROLES.SUPER_ADMIN ||
        role === APPCONSTANTS.ROLES.SUPER_USER)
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
  private onSubmit = ({ operatingUnit: { account, ...operatingUnit }, users }: IOuFormValues) => {
    const { accountId, tenantId } = this.props.match.params;
    const { countryId } = this.props;
    this.props.createOperatingUnit({
      payload: {
        ...operatingUnit,
        users: users.map((user) => ({
          ...user,
          first_name: user.first_name.trim(),
          last_name: user.last_name.trim(),
          timezone: user.timezone?._id,
          username: user.email,
          country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
          country_code: user.country.country_code
        })),
        country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID),
        account: account?._id || accountId,
        parent_organization_id: (accountId ? tenantId : account?.tenant_id) as string,
        tenant_id: (accountId ? tenantId : account?.tenant_id) as string
      },
      successCb: () => {
        this.navigateBack();
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.OU_CREATION_SUCCESS);
      },
      failureCb: (e: Error) =>
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.OU_CREATION_FAIL))
    });
  };
}

const mapStateToProps = (state: AppState): IStateProps => ({
  loading: state.operatingUnit.loading,
  role: state.user.user.role,
  countryId: state.user.user.countryId
});

const mapDispatchToProps = (dispatch: Dispatch): IDispatchProps => ({
  createOperatingUnit: (data: Omit<ICreateOperatingUnitRequest, 'type'>) => dispatch(createOperatingUnitRequest(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateOperatingUnit);
