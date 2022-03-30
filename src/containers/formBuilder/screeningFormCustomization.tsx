import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import AccordianView from './AccordianView';
import screeningFormData from './screeningForm';
import enrollmentFormData from './enrollmentForm';
import assessmentFormData from './assessmentForm';
import { IViewType } from './views/view';
import { FormType as FormTypes } from '../region/RegionCustomization';
import { clearFormMeta, customizeFormRequest, fetchFormMetaRequest } from '../../store/workflow/actions';
import { screeningFormMetaSelector } from '../../store/workflow/selectors';
import { FormType } from '../../store/workflow/types';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const ScreeningFormCustomization = () => {
  const dispatch = useDispatch();

  const { tenantId, regionId, form } = useParams<IMatchParams>();
  const screeningFormMeta = useSelector(screeningFormMetaSelector) || [];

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
    dispatch(fetchFormMetaRequest({ formType: 'screeninglog' }));
    return () => {
      dispatch(clearFormMeta('screeninglog'));
    };
  }, [dispatch, form]);

  const onSubmit = (data: any) => {
    if (form === FormTypes.Screening) {
      const newData = JSON.stringify({
        time: Date.now(),
        formLayout: data
      }).toString();
      dispatch(
        customizeFormRequest({
          formType: 'screening',
          tenantId,
          regionId,
          payload: newData
        })
      );
    }
  };

  return <AccordianView initialState={formData.current} allowedFields={screeningFormMeta} onSubmit={onSubmit} />;
};

export default ScreeningFormCustomization;
