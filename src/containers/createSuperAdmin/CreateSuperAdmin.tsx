import { FormApi } from 'final-form';
import React from 'react';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { History } from 'history';
import { Dispatch } from 'redux';
import { connect } from 'react-redux';

import SuperAdminForm from './SuperAdminForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import InforIcon from '../../assets/images/info-grey.svg';
import { ICreateSuperAdmin, ISuperAdminFormValues } from '../../store/superAdmin/types';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import ERRORS from '../../constants/error';
import Loader from '../../components/loader/Loader';
import { AppState } from '../../store/rootReducer';
import { createSuperAdmin } from '../../store/superAdmin/actions';
import { IRole } from '../../store/user/types';
import { fetchDefaultRole } from '../../store/user/actions';
import { resetFields } from '../../utils/commonUtils';

interface IRouteProps {
  history: History;
}

interface IDispatchProps {
  createSuperAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: ICreateSuperAdmin[];
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => void;
  fetchDefaultRole: () => void;
}

interface IStateProps {
  loading: boolean;
  roles: IRole[];
}

type Props = IRouteProps & IDispatchProps & IStateProps;

/**
 * Renders the form for super admin creation
 */
class CreateSuperAdmin extends React.Component<Props> {
  private formInstance?: FormApi<{ superAdmins: ISuperAdminFormValues[] }>;
  componentDidMount() {
    this.props.fetchDefaultRole();
  }
  public render() {
    const { loading } = this.props;
    return (
      <>
        {loading && <Loader />}
        <Form
          onSubmit={this.onSubmit}
          mutators={{
            ...arrayMutators,
            resetFields
          }}
          render={({ handleSubmit, form }: FormRenderProps<{ superAdmins: ISuperAdminFormValues[] }>) => {
            this.formInstance = form;
            return (
              <form onSubmit={handleSubmit}>
                <div className='col-lg-12 col-12'>
                  <FormContainer label='Super Admin Details' icon={InforIcon}>
                    <SuperAdminForm form={this.formInstance} />
                  </FormContainer>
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
      </>
    );
  }

  /**
   * Handler for form cancel
   */
  private onCancel = () => {
    this.props.history.push(PROTECTED_ROUTES.regionDashboard);
  };

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ superAdmins }: { superAdmins: ISuperAdminFormValues[] }) => {
    const { roles } = this.props;
    const superAdminRole = roles.filter((role: { name: string }) => role.name === APPCONSTANTS.ROLES.SUPER_ADMIN);
    const reportAdminRole = roles.filter((role: { name: string }) => role.name === APPCONSTANTS.ROLES.REPORT_ADMIN);
    const data: ICreateSuperAdmin[] = superAdmins.map(
      (superAdmin) =>
        ({
          ...superAdmin,
          timezone: superAdmin.timezone._id,
          username: superAdmin.email,
          roles: {
            default: [superAdminRole[0]._id, reportAdminRole[0]._id]
          },
          // is_report_admin: superAdmin.is_report_admin === APPCONSTANTS.YES,
          is_super_admin: true
        } as ICreateSuperAdmin)
    );
    this.props.createSuperAdmin({
      data,
      successCb: () => {
        this.props.history.push(PROTECTED_ROUTES.superAdmin);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SUPER_ADMIN_CREATE_SUCCESS);
      },
      failureCb: (e: any) => {
        if (e.message === ERRORS.NETWORK_ERROR.message) {
          toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
        } else {
          toastCenter.error(APPCONSTANTS.ERROR, e.message || APPCONSTANTS.SUPER_ADMIN_CREATE_FAIL);
        }
      }
    });
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.superAdmin.loading,
  roles: state.user.defaultRole
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  createSuperAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: ICreateSuperAdmin[];
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => dispatch(createSuperAdmin({ data, successCb, failureCb })),
  fetchDefaultRole: () => dispatch(fetchDefaultRole())
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateSuperAdmin);
