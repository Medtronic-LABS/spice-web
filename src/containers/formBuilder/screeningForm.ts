import Age from './views/age';
import BP from './views/bp';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import MentalHealthView from './views/mentalHealthView';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';
import TextLabel from './views/textLabel';
import TimeView from './views/timeView';

const screeningFormData = [
  new CardView({ id: 'bio_data', title: 'Bio Data' }),
  new EditText({
    id: 'national_id',
    hint: 'Enter National ID',
    title: 'National ID',
    maxLength: 13,
    isSummary: true,
    family: 'bio_data',
    isMandatory: true,
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'first_name',
    isSummary: true,
    hint: 'Enter First Name',
    title: 'First Name',
    inputType: 96,
    family: 'bio_data',
    isMandatory: true,
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'middle_name',
    hint: 'Enter Middle Name',
    inputType: 96,
    isSummary: true,
    title: 'Middle Name',
    family: 'bio_data',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'last_name',
    hint: 'Enter Last Name',
    title: 'Last Name',
    isSummary: true,
    inputType: 96,
    family: 'bio_data',
    isMandatory: true,
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'phone_number',
    hint: 'Enter Mobile Number',
    maxLength: 9,
    errorMessage: 'The number entered should consist 9 digits',
    isSummary: true,
    inputType: 3,
    title: 'Mobile Number',
    family: 'bio_data',
    isMandatory: true,
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new Spinner({
    id: 'phone_number_category',
    hint: 'Choose Type',
    defaultValue: 'personal',
    title: 'Mobile Number Category',
    family: 'bio_data',
    isMandatory: true,
    optionsList: [
      { name: 'Personal', id: 'Personal' },
      { name: 'Family Member', id: 'Family Member' },
      { name: 'Friend', id: 'Friend' }
    ]
  }),
  new EditText({
    id: 'landmark',
    hint: 'Enter Landmark',
    title: 'Landmark',
    isSummary: true,
    family: 'bio_data',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new CardView({ id: 'bio_metrics', title: 'Biometrics' }),
  new RadioGroup({
    id: 'gender',
    isSummary: true,
    title: 'Gender',
    family: 'bio_metrics',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      { name: 'Male', id: 'Male' },
      { name: 'Female', id: 'Female' },
      { name: 'Non-Binary', id: 'Non-Binary' }
    ],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true
    }
  }),
  new Age({
    id: 'dob_details',
    isMandatory: true,
    isSummary: true,
    disableFutureDate: true,
    family: 'bio_metrics',
    title: 'Age',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true
    }
  }),
  new EditText({
    id: 'height',
    inputType: 2,
    minValue: 10,
    maxValue: 300,
    maxLength: 3,
    blockedCharacterSet: '0',
    hint: 'Enter Height',
    title: 'Height (in cm)',
    family: 'bio_metrics',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'weight',
    inputType: 2,
    minValue: 10,
    maxLength: 3,
    maxValue: 400,
    hint: 'Enter Weight',
    blockedCharacterSet: '0',
    title: 'Weight (in kg)',
    family: 'bio_metrics',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new RadioGroup({
    id: 'is_regular_smoker',
    family: 'bio_metrics',
    title: 'Are you a regular smoker or have you been a regular smoker in the past 12 months?',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      { name: 'Yes', id: 'yes' },
      { name: 'No', id: 'no' }
    ],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true
    }
  }),
  new CardView({ id: 'bp_log', title: 'Blood Pressure' }),
  new RadioGroup({
    id: 'is_family_htn_diagnosis',
    family: 'bp_log',
    title: 'Have you been diagnosed with High Blood Pressure or Hypertension before?',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      { name: 'Yes', id: 'yes' },
      { name: 'No', id: 'no' }
    ],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true
    }
  }),
  new BP({
    id: 'bplog_details',
    maxLength: 3,
    title: 'Blood Pressure',
    family: 'bp_log',
    isMandatory: true,
    isSummary: true,
    maxValue: 300,
    minValue: 50,
    pulseMaxValue: 300,
    pulseMinValue: 35,
    instructions: [
      'Ensure participant has rested for at least 5 minutes before capturing readings.',
      'Ensure participant is sitting calmly on a chair/stool with their feet flat on the floor, their back upright and supported.',
      `Rest the participant's arm on a flat surface at heart level.`,
      'Place the bottom of the cuff above the bend of the elbow.',
      'Take at least 2 readings (on separate arms of the participant) with a gap/break of 1 minute between the two readings and record both results.'
    ],
    totalCount: 2,
    customizableFields: { isMandatory: true, isSummary: true, instructions: true, totalCount: true }
  }),
  new CardView({ id: 'glucose_log', title: 'Blood Glucose' }),
  new RadioGroup({
    id: 'is_before_diabetic_diagnosis',
    isMandatory: true,
    family: 'glucose_log',
    title: 'Have you been diagnosed with High Blood Sugar or Diabetes before?',
    orientation: 0,
    optionsList: [
      { name: 'Yes', id: 'yes' },
      { name: 'No', id: 'no' }
    ],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true
    }
  }),
  new EditText({
    id: 'blood_glucose',
    inputType: 8192,
    maxLength: 4,
    maxValue: 16.7,
    minValue: 0.6,
    hint: 'Enter Glucose Reading',
    title: 'Blood Glucose (mmol/L)',
    family: 'glucose_log',
    condition: [
      {
        lengthGreaterThan: 0,
        targetId: 'last_meal_time',
        enabled: true
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'last_meal_time',
    isEnabled: false,
    title: 'Time of Last Meal',
    family: 'glucose_log',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new CardView({
    id: 'phq4',
    title: 'Mental Health'
  }),
  new TimeView({ id: 'last_meal_time', isEnabled: false, title: 'Time of Last Meal', family: 'glucose_log' }),
  new CardView({ id: 'phq4', title: 'Mental Health' }),
  new TextLabel({
    family: 'phq4',
    id: 'health_text',
    title: 'Over the last 2 weeks, how often have you been bothered by the following problems?'
  }),
  new MentalHealthView({
    title: 'Mental Health',
    family: 'phq4',
    isMandatory: true,
    id: 'phq4_mental_health',
    localDataCache: 'PHQ4',
    customizableFields: {
      isMandatory: true,
      isSummary: true
    }
  }),
  new Button({ title: 'Submit', id: 'btnSubmit', action: 'formSubmission' })
];

export default screeningFormData;
