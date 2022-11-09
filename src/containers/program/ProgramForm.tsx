import { useEffect } from 'react';
import { FormApi } from 'final-form';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';
import TextInput from '../../components/formFields/TextInput';
import SelectInput from '../../components/formFields/SelectInput';
import Checkbox from '../../components/formFields/Checkbox';
import {
  siteListDropdownLoadingSelector,
  siteListDropdownSelector,
  cachedRegionTenantIdSelector,
  siteLoadingSelector
} from '../../store/site/selectors';
import { fetchSiteDropdownRequest } from '../../store/site/actions';
import { getRegionsLoadingSelector } from '../../store/region/selectors';
import { IProgramFormValues } from '../../store/program/types';
import { composeValidators, required, minLength, convertToCaptilize } from '../../utils/validation';

interface IProgramFormProps {
  form: FormApi<{ program: IProgramFormValues }>;
  tenantId: string;
  regionTenantId: string;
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
const ProgramForm = (props: IProgramFormProps & IMatchParams): React.ReactElement => {
  const { tenantId, regionTenantId, isEdit = false } = props;
  const dispatch = useDispatch();

  const siteList = useSelector(siteListDropdownSelector);
  const cachedRegionTenantId = useSelector(cachedRegionTenantIdSelector);
  const siteListLoading = useSelector(siteListDropdownLoadingSelector);
  const regionLoading = useSelector(getRegionsLoadingSelector);

  useEffect(() => {
    if (regionTenantId && regionTenantId !== cachedRegionTenantId) {
      dispatch(fetchSiteDropdownRequest({ tenantId, regionTenantId }));
    }
  }, [dispatch, regionTenantId, cachedRegionTenantId, tenantId]);

  const siteLoading = useSelector(siteLoadingSelector);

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
      <div className='col-lg-6 col-6'>
        <Field
          name='program.sites'
          type='text'
          validate={required}
          render={({ input, meta }) => (
            <SelectInput
              {...(input as any)}
              label='Site'
              errorLabel='site'
              valueKey='_id'
              labelKey='name'
              isMulti={true}
              isModel={isEdit}
              options={siteList}
              loadingOptions={siteListLoading || siteLoading || regionLoading}
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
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
