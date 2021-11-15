import { FormApi, Tools } from 'final-form';
import React from 'react';
import { useHistory } from 'react-router';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';

import SiteUser from './SiteUser';
import CreateSiteBasicDetails from './CreateSiteBasicDetails';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import FormContainer from '../../components/formContainer/FormContainer';
import SiteBasicDetailsIcon from '../../assets/images/info-grey.svg';
import SiteAddUserIcon from '../../assets/images/avatar-o.svg';
import { ISelectOption } from '../../components/formFields/SelectInput';
import { IAddUserFormValues } from './SiteUser';

import styles from './CreateSite.module.scss';

export interface ICreateSiteFormValues {
  site: {
    name: string;
    type: ISelectOption;
    country_code: string;
    email: string;
    address_1: string;
    address_2: string;
    state: ISelectOption;
    operating_city: ISelectOption;
    pincode: number;
    location: string;
  };
  user: IAddUserFormValues[];
}

interface IMatchParams {
  regionId: string;
}

const CreateSite = (props: IMatchParams): React.ReactElement => {
  let formInstance: FormApi<ICreateSiteFormValues>;
  const history = useHistory();

  /**
   * Handler for form cancel
   */
  const onCancel = () => {
    history.push(PROTECTED_ROUTES.regionDashboard);
  };

  /**
   * Resets all the fields whose name contains given substring,
   * @param param0
   * @param state
   * @param utils
   */
  const resetFields = ([subStrOfKey]: [string], state: any, utils: Tools<ICreateSiteFormValues>) => {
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
  const onSubmit = ({ site, user: siteUser }: ICreateSiteFormValues) => {
    const data = {
      ...site,
      users: siteUser.map((user: IAddUserFormValues) => ({
        first_name: user.firstName,
        last_name: user.lastName,
        username: user.email,
        email: user.email,
        phone_number: user.phoneNumber
      }))
    };
    return data;
  };

  return (
    <div className={styles.createSiteContainer}>
      <div className={`${styles.createSiteWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
        <div className='page-title d-flex align-items-center'>
          <Link
            className={`home-icon d-flex align-items-center justify-content-center me-dot75 lh-0`}
            to={PROTECTED_ROUTES.regionDashboard}
          >
            <img className='d-inline-block' src={HomeIcon} alt='Home' />
          </Link>
          Create Site
        </div>
        <div className='px-sm-2dot25 px-0 py-1dot375'>
          <Form
            onSubmit={onSubmit}
            mutators={{
              ...arrayMutators,
              resetFields
            }}
            render={({ handleSubmit, form }: FormRenderProps<ICreateSiteFormValues>) => {
              formInstance = form;
              return (
                <form onSubmit={handleSubmit}>
                  <div className='row g-1dot25'>
                    <div className='col-lg-6 col-12'>
                      <FormContainer label='Basic Details' icon={SiteBasicDetailsIcon}>
                        <CreateSiteBasicDetails />
                      </FormContainer>
                    </div>
                    <div className='col-lg-6 col-12'>
                      <FormContainer label='Add User' icon={SiteAddUserIcon}>
                        <SiteUser form={formInstance} />
                      </FormContainer>
                    </div>
                  </div>
                  <div className='col-12 mt-1dot25 d-flex'>
                    <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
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
};

export default CreateSite;
