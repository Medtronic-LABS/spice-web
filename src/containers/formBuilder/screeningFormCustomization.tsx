import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import AccordianView from './AccordianView';
import screeningFormData from './screeningForm';
import enrollmentFormData from './enrollmentForm';
import assessmentFormData from './assessmentForm';
import { IViewType } from './views/view';
import { FormTypes } from '../region/RegionCustomization';
import { clearFormMeta, customizeFormRequest, fetchFormMetaRequest } from '../../store/workflow/actions';
import { formMetaSelector } from '../../store/workflow/selectors';
import { FormType } from '../../store/workflow/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const ScreeningFormCustomization = () => {
  const dispatch = useDispatch();

  const { tenantId, regionId, form } = useParams<IMatchParams>();
  const formMeta = useSelector(formMetaSelector) || [];

  const formData = useRef([] as IViewType[]);
  switch (form) {
    case FormTypes.Screening:
      formData.current = screeningFormData;
      break;
    case FormTypes.Enrollment:
      formData.current = enrollmentFormData;
      break;
    case FormTypes.Assessment:
      formData.current = assessmentFormData;
      break;
    default:
      break;
  }

  useEffect(() => {
    dispatch(
      fetchFormMetaRequest({
        formType: form as FormType,
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FETCH_FORM_META_ERROR));
        }
      })
    );
    return () => {
      dispatch(clearFormMeta(form as FormType));
    };
  }, [dispatch, form]);

  const onSubmit = (data: any) => {
    const newData = JSON.stringify({
      time: Date.now(),
      formLayout: data
    }).toString();
    dispatch(
      customizeFormRequest({
        formType: form as FormType,
        tenantId,
        regionId,
        payload: newData,
        successCb: () => {
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            APPCONSTANTS.FORM_CUSTOMIZATION_SUCCESS.replace('Dynamic', form.charAt(0).toUpperCase() + form.slice(1))
          );
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FORM_CUSTOMIZATION_ERROR.replace('dynamic', form))
          );
        }
      })
    );
  };

  return <AccordianView initialState={formData.current} allowedFields={formMeta} onSubmit={onSubmit} />;
};

export default ScreeningFormCustomization;
