import { FormApi, Tools } from 'final-form';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';

import toastCenter from '../../utils/toastCenter';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import FormContainer from '../../components/formContainer/FormContainer';
import SiteBasicDetailsIcon from '../../assets/images/info-grey.svg';
import SiteAddUserIcon from '../../assets/images/avatar-o.svg';
import { ISelectOption } from '../../components/formFields/SelectInput';
import APPCONSTANTS from '../../constants/appConstants';
import Loader from '../../components/loader/Loader';
import UserForm from '../../components/userForm/UserForm';

import SiteBasicDetailsForm from './SiteBasicDetailsForm';
import { ISiteCountyList, ISiteCultureList, ISiteDropdownList, ISitePayload } from '../../store/site/types';
import { createSiteRequest } from '../../store/site/actions';
import { siteLoadingSelector } from '../../store/site/selectors';

import styles from './CreateSite.module.scss';

export interface IAddUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  timezone: { _id: string; description: string };
  gender: string;
  address: string;
  role_name: ISelectOption;
}

export interface ICreateSiteFormValues {
  site: {
    name: string;
    site_type: ISelectOption;
    email: string;
    accounts: ISiteDropdownList;
    operatingunit: ISiteDropdownList;
    address_1: string;
    address_2: string;
    county: ISiteCountyList;
    city: string;
    postal_code: string;
    location: string;
    culture: ISiteCultureList;
  };
  users: IAddUserFormValues[];
}

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  ouId?: string;
  accountId?: string;
}

interface IRouteProps extends RouteComponentProps<IMatchParams> {}

/**
 * Renders the form for create site
 */
const CreateSite = (props: IRouteProps): React.ReactElement => {
  let formInstance: FormApi<ICreateSiteFormValues>;
  const history = useHistory();
  const dispatch = useDispatch();

  const loading = useSelector(siteLoadingSelector);
  const { regionId, tenantId, accountId, ouId } = props.match.params;

  /**
   * Handler for form cancel
   */
  const onCancel = () => {
    const url = ((regionId && PROTECTED_ROUTES.siteByRegion) ||
      (accountId && PROTECTED_ROUTES.siteByAccount) ||
      (ouId && PROTECTED_ROUTES.siteByOu)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:ouId)/, (regionId || ouId || accountId) as string)
    );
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

  const onCreateSuccess = () => {
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_CREATION_SUCCESS);
    onCancel();
  };

  const onCreateFailure = (e: Error) => {
    toastCenter.error(APPCONSTANTS.ERROR, e.message);
  };

  /**
   * Handler for form submition action
   * @param values
   */
  const onSubmit = ({ site, users }: ICreateSiteFormValues) => {
    const data: ISitePayload = {
      ...site,
      site_type: site.site_type.value,
      accounts: accountId || site.accounts._id,
      operatingunit: ouId || site.operatingunit._id,
      parent_organization_id: ouId ? tenantId : site.operatingunit.tenant_id,
      tenant_id: ouId ? tenantId : site.operatingunit.tenant_id,
      county: site.county._id,
      postal_code: Number(site.postal_code),
      culture: site.culture._id,
      users: users.map((user: IAddUserFormValues) => ({
        ...user,
        username: user.email,
        timezone: user.timezone._id,
        role_name: user.role_name.value,
        is_added: true,
        company_name: ''
      }))
    };
    dispatch(createSiteRequest({ data, successCb: onCreateSuccess, failureCb: onCreateFailure }));
  };

  return (
    <>
      {loading && <Loader />}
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
                          <SiteBasicDetailsForm tenantId={tenantId} form={formInstance} />
                        </FormContainer>
                      </div>
                      <div className='col-lg-6 col-12'>
                        <FormContainer label='Add User' icon={SiteAddUserIcon}>
                          <UserForm form={form} isShowRole={true} />
                        </FormContainer>
                      </div>
                    </div>
                    <div className='col-12 mt-1dot25 d-flex'>
                      <button
                        type='button'
                        className='btn secondary-btn me-dot625 px-1dot125 ms-auto'
                        onClick={onCancel}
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
    </>
  );
};

export default CreateSite;
