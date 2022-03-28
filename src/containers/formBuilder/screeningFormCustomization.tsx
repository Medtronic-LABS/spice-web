import AccordianView from './AccordianView';
import screeningFormData from './screeningForm';
import enrollmentFormData from './enrollmentForm';
import assessmentFormData from './assessmentForm';
import registeredFields from './registeredFields';
import { useParams } from 'react-router-dom';
import { useRef } from 'react';
import { IViewType } from './views/view';
import { FormType } from '../region/RegionCustomization';

interface IMatchParams {
  form: string;
}

const ScreeningFormCustomization = () => {
  const { form } = useParams<IMatchParams>();
  const formData = useRef([] as IViewType[]);
  switch (form) {
    case FormType.Screening:
      formData.current = screeningFormData;
      break;
    case FormType.Enrollment:
      formData.current = enrollmentFormData;
      break;
    case FormType.Assessment:
      formData.current = assessmentFormData;
      break;
    default:
      break;
  }
  const onSubmit = (data: any) => {
    // Handle submit
  };

  return <AccordianView initialState={formData.current} allowedFields={registeredFields} onSubmit={onSubmit} />;
};

export default ScreeningFormCustomization;
