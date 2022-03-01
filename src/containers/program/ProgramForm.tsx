import { useEffect, useRef } from 'react';
import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import TextInput from '../../components/formFields/TextInput';
import SelectInput from '../../components/formFields/SelectInput';
import Checkbox from '../../components/formFields/Checkbox';

import APPCONSTANTS from '../../constants/appConstants';
import {
  accountDropdownLoadingSelector,
  accountDropdownSelector,
  siteListDropdownLoadingSelector,
  siteListDropdownSelector
} from '../../store/group/selectors';
import {
  operatingUnitDropdownSelector,
  operatingUnitDropdownLoadingSelector
} from '../../store/operatingUnit/selectors';
import { clearDropdownValues, fetchAccountDropdownRequest, fetchSiteDropdownRequest } from '../../store/group/actions';
import { clearOUDropdown, fetchOperatingUnitDropdownRequest } from '../../store/operatingUnit/actions';
import { roleSelector } from '../../store/user/selectors';
import { getOperatingUnitDetailSelector, operatingUnitLoadingSelector } from '../../store/operatingUnit/selectors';
import { fetchOperatingUnitDetail } from '../../store/operatingUnit/actions';
import { accountSelector } from '../../store/account/selectors';
import { fetchAccountDetailReq } from '../../store/account/actions';
import { siteLoadingSelector, siteSelector } from '../../store/site/selectors';
import { fetchSiteSummaryRequest } from '../../store/site/actions';
import { IProgramFormValues } from '../../store/program/types';
import { composeValidators, required, minLength, convertToCaptilize } from '../../utils/validation';

interface IProgramFormProps {
  form: FormApi<{ program: IProgramFormValues }>;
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
 * Form for Program Form
 * @param param0
 * @returns {React.ReactElement}
 */
const ProgramForm = ({ form, tenantId, isEdit = false }: IProgramFormProps & IMatchParams): React.ReactElement => {
  const dispatch = useDispatch();

  const { accountId, OUId, siteId } = useParams<IMatchParams>();
  const isValueUpdated = useRef(false);

  const accountList = useSelector(accountDropdownSelector);
  const operatingUnitList = useSelector(operatingUnitDropdownSelector);
  const siteList = useSelector(siteListDropdownSelector);
  const accountListLoading = useSelector(accountDropdownLoadingSelector);
  const operatingUnitListLoading = useSelector(operatingUnitDropdownLoadingSelector);
  const siteListLoading = useSelector(siteListDropdownLoadingSelector);

  useEffect(() => {
    if (!(accountId || OUId || siteId) && !isEdit) {
      dispatch(fetchAccountDropdownRequest({ tenantId }));
    }
    if (accountId && !OUId && !siteId && !isEdit) {
      dispatch(fetchOperatingUnitDropdownRequest({ tenantId }));
    }
    if (!accountId && OUId && !siteId && !isEdit) {
      dispatch(fetchSiteDropdownRequest({ tenantId }));
    }
    return () => {
      dispatch(clearDropdownValues());
      dispatch(clearOUDropdown());
    };
  }, [dispatch, tenantId, accountId, OUId, siteId, isEdit]);

  // Logic for ou, account and site autoselecting when the route is createProgramBySite
  // route is createProgramBySite, if isEdit = false and the route contains OUId param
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

  /**
   * It handles the automatic prepopulation of field values with site module while refresh
   * the screen.
   */
  useEffect(() => {
    if (!isEdit && siteId && !isValueUpdated.current) {
      const { values: formValues = {} } = form?.getState?.() || {};
      const siteFormValue = (formValues as any)?.program?.site;
      if (form && !siteFormValue && site?._id === siteId && site?.account?.name) {
        isValueUpdated.current = true;
        form.batch(() => {
          form?.change('program.account' as any, site?.account);
          form?.change('program.operating_unit' as any, site?.operating_unit);
          form?.change('program.site' as any, site);
        });
      }
    }
  });

  // Logic for ou and account autoselecting when the route is createProgramByOu
  // route is createProgramByOu, if isEdit = false and the route contains OUId param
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

  /**
   * It handles the prepopulation of fields while refresh. The field values are prepopulated
   * when drilldown the modules. The same field values are sets while refresh with drilldown
   * untill operating unit module.
   */
  useEffect(() => {
    if (!isEdit && OUId && !isValueUpdated.current) {
      const { values: formValues = {} } = form?.getState?.() || {};
      const oUFormValue = (formValues as any)?.program?.operating_unit;
      if (form && !oUFormValue && operatingUnit?._id && operatingUnit?._id === OUId && operatingUnit?.account?.name) {
        isValueUpdated.current = true;
        form.batch(() => {
          form?.change('program.account' as any, operatingUnit.account);
          form?.change('program.operating_unit' as any, operatingUnit);
        });
      }
    }
  });

  // Logic for account autoselecting when the route is createProgramByAccount
  // route is createProgramByAccount, if isEdit = false and the route contains accountId param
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
      const accountsFormValue = (formValues as any)?.program?.accounts;
      if (form && !accountsFormValue && account?._id === accountId) {
        isValueUpdated.current = true;
        form.batch(() => {
          form?.change('program.account' as any, account);
        });
      }
    }
  });

  const loadOU = (value: { tenant_id: string }) => {
    try {
      if (value?.tenant_id && !(OUId || siteId)) {
        dispatch(fetchOperatingUnitDropdownRequest({ tenantId: value.tenant_id }));
        form.change('program.operating_unit' as keyof { program: IProgramFormValues }, undefined);
        form.change('program.site' as keyof { program: IProgramFormValues }, undefined);
      }
    } catch (e) {
      if (e instanceof Error) {
        console.error(e);
      }
    }
  };

  const loadSite = (value: { tenant_id: string }) => {
    try {
      if (value?.tenant_id && !siteId) {
        dispatch(fetchSiteDropdownRequest({ tenantId: value.tenant_id }));
        form.change('program.site' as keyof { program: IProgramFormValues }, undefined);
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
          name='program.name'
          type='text'
          validate={composeValidators(required, minLength(2))}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Program Name'
              disabled={isEdit}
              errorLabel='program name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      {showAccountField && (
        <div className='col-lg-3 col-6'>
          <Field
            name='program.account'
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
            name='program.operating_unit'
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
            name='program.site'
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
      {isEdit && (
        <div className='col-6'>
          <Field
            name='program.is_active'
            type='checkbox'
            render={({ input }) => <Checkbox switchCheckbox={true} label='Status' {...input} />}
          />
        </div>
      )}
    </div>
  );
};

export default ProgramForm;
