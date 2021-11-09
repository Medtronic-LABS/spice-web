import { FormApi, Tools } from 'final-form';
import React from 'react';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';

import SuperAdminForm, { ISuperAdminFormValues } from './SuperAdminForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import InforIcon from '../../assets/images/info-grey.svg';

import styles from './CreateSuperAdmin.module.scss';

export interface ISuperFormValues {
  superAdmin: ISuperAdminFormValues[];
}

/**
 * Renders the form for super admin creation
 */
class CreateSuperAdmin extends React.Component {
  private formInstance?: FormApi<ISuperFormValues>;
  public render() {
    return (
      <div className={styles.createSuperContainer}>
        <div className={`${styles.createSuperWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
          <div className='page-title d-flex align-items-center'>
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.createSuperAdmin}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Create Super Admin
          </div>
          <div className='px-sm-2dot25 px-0 py-1dot375'>
            <Form
              onSubmit={this.onSubmit}
              mutators={{
                ...arrayMutators,
                resetFields: this.resetFields
              }}
              render={({ handleSubmit, form }: FormRenderProps<ISuperFormValues>) => {
                this.formInstance = form;
                return (
                  <form onSubmit={handleSubmit}>
                    <div className='col-lg-12 col-12'>
                      <FormContainer label='Basic Details' icon={InforIcon}>
                        <SuperAdminForm form={this.formInstance} />
                      </FormContainer>
                    </div>
                    <div className='col-12 mt-1dot25 d-flex'>
                      <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto'>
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
  private resetFields = ([subStrOfKey]: [string], state: any, utils: Tools<ISuperFormValues>) => {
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
   * Handler for form submition action
   * @param values
   */
  private onSubmit = () => {
    // Form submition action
  };
}

export default CreateSuperAdmin;
