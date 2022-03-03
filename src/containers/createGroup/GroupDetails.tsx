import { useEffect, useRef } from 'react';
import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, required, minLength, convertToCaptilize } from '../../utils/validation';
import SelectInput from '../../components/formFields/SelectInput';

import { ICreateGroupFormValues, IGroupDropdownList } from '../../store/group/types';
import { useParams } from 'react-router-dom';
import APPCONSTANTS from '../../constants/appConstants';
import { languageDropdownLoadingSelector, languageDropdownSelector } from '../../store/group/selectors';
import {
  operatingUnitDropdownSelector,
  operatingUnitDropdownLoadingSelector
} from '../../store/operatingUnit/selectors';
import { clearDropdownValues, fetchLanguageDropdownRequest } from '../../store/group/actions';
import { clearOUDropdown, fetchOperatingUnitDropdownRequest } from '../../store/operatingUnit/actions';
import { roleSelector } from '../../store/user/selectors';
import { getOperatingUnitDetailSelector, operatingUnitLoadingSelector } from '../../store/operatingUnit/selectors';
import { fetchOperatingUnitDetail } from '../../store/operatingUnit/actions';
import { accountOptionsLoadingSelector, accountOptionsSelector, accountSelector } from '../../store/account/selectors';
import { fetchAccountDetailReq, fetchAccountOptionsRequest } from '../../store/account/actions';
import {
  siteListDropdownLoadingSelector,
  siteListDropdownSelector,
  siteLoadingSelector,
  siteSelector
} from '../../store/site/selectors';
import { clearSiteDropdown, fetchSiteDropdownRequest, fetchSiteSummaryRequest } from '../../store/site/actions';
import Checkbox from '../../components/formFields/Checkbox';

interface IAddUserFormProps {
  form: FormApi<ICreateGroupFormValues>;
  tenantId: string;
  isEdit?: boolean;
}

interface IMatchParams {
  regionId?: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

/**
 * Form for Group Details
 * @param param0
 * @returns {React.ReactElement}
 */
const GroupDetailsForm = ({ form, tenantId, isEdit = false }: IAddUserFormProps & IMatchParams): React.ReactElement => {
  const dispatch = useDispatch();

  const { accountId, OUId, siteId } = useParams<IMatchParams>();
  const isValueUpdated = useRef(false);

  const accountList = useSelector(accountOptionsSelector);
  const operatingUnitList = useSelector(operatingUnitDropdownSelector);
  const siteList = useSelector(siteListDropdownSelector);
  const languageList = useSelector(languageDropdownSelector);
  const accountListLoading = useSelector(accountOptionsLoadingSelector);
  const operatingUnitListLoading = useSelector(operatingUnitDropdownLoadingSelector);
  const siteListLoading = useSelector(siteListDropdownLoadingSelector);
  const languageListLoading = useSelector(languageDropdownLoadingSelector);

  useEffect(() => {
    if (!(accountId || OUId || siteId) && !isEdit) {
      dispatch(fetchAccountOptionsRequest(tenantId));
    }
    if (accountId && !OUId && !siteId && !isEdit) {
      dispatch(fetchOperatingUnitDropdownRequest({ tenantId }));
    }
    if (!accountId && OUId && !siteId && !isEdit) {
      dispatch(fetchSiteDropdownRequest({ tenantId }));
    }
    dispatch(fetchLanguageDropdownRequest());
    return () => {
      dispatch(clearDropdownValues());
      dispatch(clearSiteDropdown());
      dispatch(clearOUDropdown());
    };
  }, [dispatch, tenantId, accountId, OUId, siteId, isEdit]);

  // Logic for ou, account and site autoselecting when the route is createGroupBySite
  // route is createGroupBySite, if isEdit = false and the route contains OUId param
  const role = useSelector(roleSelector);
  const { ROLES } = APPCONSTANTS;
  const showAccountField = ROLES.SUPER_ADMIN === role || ROLES.SUPER_USER === role || ROLES.REGION_ADMIN === role;
  const showOuField = showAccountField || ROLES.ACCOUNT_ADMIN === role;
  const showSiteField = showOuField || ROLES.OPERATING_UNIT_ADMIN === role;
  const site = useSelector(siteSelector);
  const siteLoading = useSelector(siteLoadingSelector);
  useEffect(() => {
    if (!isEdit && siteId && site?._id !== siteId) {
      dispatch(
        fetchSiteSummaryRequest({
          tenantId,
          id: siteId
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!isEdit && siteId && !isValueUpdated.current) {
      const { values: formValues = {} } = form?.getState?.() || {};
      const siteFormValue = (formValues as any)?.group?.site;
      if (form && !siteFormValue && site?._id === siteId && site?.account?.name) {
        isValueUpdated.current = true;
        form?.change('group.account' as any, site?.account);
        form?.change('group.operating_unit' as any, site?.operating_unit);
        form?.change('group.site' as any, site);
      }
    }
  });

  // Logic for ou and account autoselecting when the route is createGroupByOu
  // route is createGroupByOu, if isEdit = false and the route contains OUId param
  const operatingUnit = useSelector(getOperatingUnitDetailSelector);
  const operatingUnitLoading = useSelector(operatingUnitLoadingSelector);
  useEffect(() => {
    if (!isEdit && OUId && operatingUnit?._id !== OUId) {
      dispatch(
        fetchOperatingUnitDetail({
          tenantId,
          _id: OUId
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!isEdit && OUId && !isValueUpdated.current) {
      const { values: formValues = {} } = form?.getState?.() || {};
      const oUFormValue = (formValues as any)?.group?.operating_unit;
      if (form && !oUFormValue && operatingUnit?._id && operatingUnit?._id === OUId && operatingUnit?.account?.name) {
        isValueUpdated.current = true;
        form?.change('group.account' as any, operatingUnit.account);
        form?.change('group.operating_unit' as any, operatingUnit);
      }
    }
  });

  // Logic for account autoselecting when the route is createGroupByAccount
  // route is createGroupByAccount, if isEdit = false and the route contains accountId param
  const account = useSelector(accountSelector);
  useEffect(() => {
    if (!isEdit && accountId && account?._id !== accountId) {
      dispatch(
        fetchAccountDetailReq({
          tenantId,
          _id: accountId,
          is_user_not_required: true
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!isEdit && accountId && !isValueUpdated.current) {
      const { values: formValues = {} } = form?.getState?.() || {};
      const accountsFormValue = (formValues as any)?.group?.accounts;
      if (form && !accountsFormValue && account?._id === accountId) {
        isValueUpdated.current = true;
        form?.change('group.account' as any, account);
      }
    }
  });

  const loadOU = (value: IGroupDropdownList) => {
    try {
      if (value?.tenant_id && !(OUId || siteId)) {
        dispatch(fetchOperatingUnitDropdownRequest({ tenantId: value.tenant_id }));
        form.change('group.operating_unit' as keyof ICreateGroupFormValues, undefined);
        form.change('group.site' as keyof ICreateGroupFormValues, undefined);
      }
    } catch (e) {
      if (e instanceof Error) {
        console.error(e);
      }
    }
  };

  const loadSite = (value: IGroupDropdownList) => {
    try {
      if (value?.tenant_id && !siteId) {
        dispatch(fetchSiteDropdownRequest({ tenantId: value.tenant_id }));
        form.change('group.site' as keyof ICreateGroupFormValues, undefined);
      }
    } catch (e) {
      if (e instanceof Error) {
        console.error(e);
      }
    }
  };

  return (
    <div className='row gx-1dot25'>
      <div className='col-12 col-md-6'>
        <Field
          name='group.name'
          type='text'
          validate={composeValidators(required, minLength(2))}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Group Name'
              disabled={isEdit}
              errorLabel='group name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-lg-3 col-6'>
        <Field
          name='group.type'
          type='text'
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Type'
              required={false}
              options={APPCONSTANTS.GROUP_TYPE}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      {showAccountField && (
        <div className='col-lg-3 col-6'>
          <Field
            name='group.account'
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                input={input}
                label='Account'
                errorLabel='account'
                valueKey={isEdit ? '_id' : 'tenant_id'}
                labelKey='name'
                options={accountList}
                loadingOptions={accountListLoading}
                disabled={isEdit || Boolean(accountId) || Boolean(OUId) || Boolean(siteId)}
                onChange={loadOU}
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
      )}
      {showOuField && (
        <div className='col-lg-3 col-6'>
          <Field
            name='group.operating_unit'
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                input={input}
                label='Operating Unit'
                errorLabel='operating unit'
                valueKey={isEdit ? '_id' : 'tenant_id'}
                labelKey='name'
                options={operatingUnitList}
                loadingOptions={operatingUnitListLoading || operatingUnitLoading}
                disabled={isEdit || Boolean(OUId) || Boolean(siteId)}
                onChange={loadSite}
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
      )}
      {showSiteField && (
        <div className='col-lg-3 col-6'>
          <Field
            name='group.site'
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                {...(input as any)}
                label='Site'
                errorLabel='site'
                valueKey='_id'
                labelKey='name'
                options={siteList}
                loadingOptions={siteListLoading || siteLoading}
                disabled={isEdit || siteId}
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
      )}
      <div className='col-lg-3 col-6'>
        <Field
          name='group.primary_language'
          type='text'
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Primary Language'
              errorLabel='primary language'
              labelKey='name'
              valueKey='_id'
              required={false}
              options={languageList}
              loadingOptions={languageListLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-lg-3 col-6'>
        <Field
          name='group.primary_disease'
          type='text'
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Primary Disease Managed'
              errorLabel='primary disease managed'
              required={false}
              options={APPCONSTANTS.PRIMARY_DISEASE_MANAGED}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-6'>
        <Field
          name='group.location'
          type='text'
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Location'
              errorLabel='location'
              required={false}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      {isEdit && (
        <div className='col-6'>
          <Field
            name='group.is_active'
            type='checkbox'
            render={({ input }) => <Checkbox switchCheckbox={true} label='Status' {...input} />}
          />
        </div>
      )}
    </div>
  );
};

export default GroupDetailsForm;
