import axios from 'axios';
import { FormLogType, ICustomizeFormRequest, IFetchCustomizationFormRequest } from '../store/workflow/types';

export const fetchCustomizationForm = ({ tenantId, formType, countryId }: IFetchCustomizationFormRequest) =>
  axios({
    method: 'POST',
    url: '/region-customization/details',
    data: {
      tenant_id: tenantId,
      type: formType,
      category: 'Input_form',
      country: countryId
    }
  });

export const fetchFormMeta = (formType: FormLogType) =>
  axios({
    method: 'POST',
    url: '/get-meta-form',
    data: { form: formType }
  });

export const updateRegionCustomization = ({ formType, formId, tenantId, payload, regionId }: ICustomizeFormRequest) =>
  axios({
    method: 'POST',
    url: '/region-customization/update',
    data: {
      type: formType,
      country: regionId,
      tenant_id: tenantId,
      category: 'Input_form',
      form_input: payload,
      _id: formId
    }
  });
