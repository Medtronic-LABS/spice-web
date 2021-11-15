import { FormApi, Tools } from 'final-form';
import React from 'react';
import { History } from 'history';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { connect } from 'react-redux';

import OperatingUnitForm from './OperatingUnitForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import { AppState } from '../../store/rootReducer';
import HomeIcon from '../../assets/images/home.svg';
import OuFormIcon from '../../assets/images/info-grey.svg';
import OuAdminFormIcon from '../../assets/images/avatar-o.svg';
import Loader from '../../components/loader/Loader';
import UserForm, { IUserFormValues } from '../../components/userForm/UserForm';

export interface IOuFormValues {
  operatingUnit: {
    name: string;
    email: string;
    address: string;
    county: string;
  };
  users: IUserFormValues[];
}

interface IRouteProps {
  history: History;
}

interface IStateProps {
  loading: boolean;
}

type Props = IStateProps & IRouteProps;

/**
 * Renders the form for region creation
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
                          <OperatingUnitForm />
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
   * Handler for form cancel
   */
  private onCancel = () => {
    this.props.history.push(PROTECTED_ROUTES.regionDashboard);
  };

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ operatingUnit, users }: IOuFormValues) => {
    // Handler for form submit
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.region.loading
});

export default connect(mapStateToProps)(CreateOperatingUnit);
