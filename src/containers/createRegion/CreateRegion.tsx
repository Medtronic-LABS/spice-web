import { FormApi, Tools } from 'final-form';
import React from 'react';
import { History } from 'history';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';

import RegionForm from './RegionForm';
import RegionAdminForm, { IRegionAdminFormValues } from './RegionAdminForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { ISelectOption } from '../../components/formFields/SelectInput';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import RegionFormIcon from '../../assets/images/info-grey.svg';
import RegionAdminFormIcon from '../../assets/images/avatar-o.svg';

import styles from './CreateRegion.module.scss';

export interface IRegionFormValues {
  region: {
    name: string;
    countryCode: string;
    email: string;
    geographicFields: ISelectOption;
    unitMeasurements: ISelectOption;
    algorithms: ISelectOption;
  };
  regionAdmin: IRegionAdminFormValues[];
}

interface IRouteProps {
  history: History;
}

/**
 * Renders the form for region creation
 */
class CreateRegion extends React.Component<IRouteProps> {
  private formInstance?: FormApi<IRegionFormValues>;
  public render() {
    return (
      <div className={styles.createRegionContainer}>
        <div
          className={`${styles.createRegionWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}
        >
          <div className='page-title d-flex align-items-center'>
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.region}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Create Region
          </div>
          <div className='px-sm-2dot25 px-0 py-1dot375'>
            <Form
              onSubmit={() => {
                /* Handling form submition */
              }}
              mutators={{
                ...arrayMutators,
                resetFields: this.resetFields
              }}
              render={({
                handleSubmit,
                form
              }: FormRenderProps<IRegionFormValues>) => {
                this.formInstance = form;
                return (
                  <form onSubmit={handleSubmit}>
                    <div className='row g-1dot25'>
                      <div className='col-lg-6 col-12'>
                        <FormContainer
                          label='Basic Details'
                          icon={RegionFormIcon}
                        >
                          <RegionForm />
                        </FormContainer>
                      </div>
                      <div className='col-lg-6 col-12'>
                        <FormContainer
                          label='Region Admin'
                          icon={RegionAdminFormIcon}
                        >
                          <RegionAdminForm form={this.formInstance} />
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
                      <button
                        type='submit'
                        className='btn primary-btn px-1dot75'
                      >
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
  private resetFields = (
    [subStrOfKey]: [string],
    state: any,
    utils: Tools<IRegionFormValues>
  ) => {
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
    this.props.history.push(PROTECTED_ROUTES.region);
  };
}

export default CreateRegion;
