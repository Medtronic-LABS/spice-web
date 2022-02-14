import AccordianView from './AccordianView';
import screeningFormData from './screeningForm';
import registeredFields from './registeredFields';

const ScreeningFormCustomization = () => {
  const onSubmit = (data: any) => {
    // Handle submit
  };

  return <AccordianView initialState={screeningFormData} allowedFields={registeredFields} onSubmit={onSubmit} />;
};

export default ScreeningFormCustomization;
