import axios from 'axios';
import { FormLogType, ICustomizeFormRequest } from '../store/workflow/types';

export const fetchFormMeta = (formType: FormLogType) =>
  axios({
    method: 'POST',
    url: '/get-meta-form',
    data: { form: formType }
  });

export const createRegionCustomization = ({ formType, tenantId, payload, regionId }: ICustomizeFormRequest) =>
  axios({
    method: 'POST',
    url: '/region-customization/create',
    data: {
      type: formType,
      country: regionId,
      tenant_id: tenantId,
      category: 'Input_form',
      form_input: payload
    }
  });
