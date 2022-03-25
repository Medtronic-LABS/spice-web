import AccordianView from './AccordianView';
import assessmentFormData from './assessmentForm';
import registeredFields from './registeredFields';

const AssessmentFormCustomization = () => {
  const onSubmit = (data: any) => {
    // Handle submit
  };

  return <AccordianView initialState={assessmentFormData} allowedFields={registeredFields} onSubmit={onSubmit} />;
};

export default AssessmentFormCustomization;
