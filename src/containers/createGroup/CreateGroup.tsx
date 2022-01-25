import React from 'react';
import { FormApi } from 'final-form';
import { useSelector, useDispatch } from 'react-redux';
import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';

import { PROTECTED_ROUTES } from '../../constants/route';
import FormContainer from '../../components/formContainer/FormContainer';
import GroupDetailsIcon from '../../assets/images/info-grey.svg';
import Loader from '../../components/loader/Loader';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import sessionStorageServices from '../../global/sessionStorageServices';
import APPCONSTANTS from '../../constants/appConstants';

import { ICreateGroupFormValues, ICreateGroupRequestPayload } from '../../store/group/types';
import { groupLoadingSelector } from '../../store/group/selectors';
import GroupDetailsForm from './GroupDetails';
import { createGroupRequest } from '../../store/group/actions';
import { countryIdSelector } from '../../store/user/selectors';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

interface IRouteProps extends RouteComponentProps<IMatchParams> {}

/**
 * Renders the form for create group
 */
const CreateGroup = (props: IRouteProps): React.ReactElement => {
  let formInstance: FormApi<ICreateGroupFormValues>;
  const history = useHistory();
  const dispatch = useDispatch();
  const loading = useSelector(groupLoadingSelector);
  const countryId = useSelector(countryIdSelector);

  const { regionId, tenantId, accountId, OUId, siteId } = props.match.params;

  /**
   * Handler for form cancel
   */
  const onCancel = () => {
    const url = ((regionId && PROTECTED_ROUTES.groupByRegion) ||
      (accountId && PROTECTED_ROUTES.groupByAccount) ||
      (OUId && PROTECTED_ROUTES.groupByOU) ||
      (siteId && PROTECTED_ROUTES.groupBySite)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)|(:siteId)/, (regionId || OUId || accountId || siteId) as string)
    );
  };

  const onCreateSuccess = () => {
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.GROUP_CREATION_SUCCESS);
    onCancel();
  };

  const onCreateFailure = (e: Error) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.GROUP_CREATION_ERROR));

  /**
   * Handler for form submition action
   * @param values
   */
  const onSubmit = ({ group }: ICreateGroupFormValues) => {
    const data: ICreateGroupRequestPayload = {
      name: group.name,
      type: group.groupType?.value,
      location: group.location,
      primary_language: { _id: group.primary_language._id, name: group.primary_language.name },
      primary_disease: group.primary_disease.value,
      account: accountId || group.account._id,
      tenant_id: OUId ? tenantId : group.operating_unit.tenant_id,
      operating_unit: OUId || group.operating_unit._id,
      site: siteId || group.site._id,
      country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
    };
    dispatch(createGroupRequest({ data, successCb: onCreateSuccess, failureCb: onCreateFailure }));
  };

  return (
    <>
      {loading && <Loader />}
      <Form
        onSubmit={onSubmit}
        render={({ handleSubmit, form }: FormRenderProps<ICreateGroupFormValues>) => {
          formInstance = form;
          return (
            <form onSubmit={handleSubmit}>
              <div className='col-lg-12 col-12'>
                <FormContainer label='Group Details' icon={GroupDetailsIcon}>
                  <GroupDetailsForm tenantId={tenantId} form={formInstance} />
                </FormContainer>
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
    </>
  );
};

export default CreateGroup;
