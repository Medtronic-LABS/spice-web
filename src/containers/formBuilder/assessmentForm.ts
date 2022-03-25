import BP from './views/bp';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import MentalHealthView from './views/mentalHealthView';
import TextLabel from './views/textLabel';
import TimeView from './views/timeView';

const assessmentFormData = [
  new CardView({ id: 'bp_log', title: 'Blood Pressure & Vitals' }),
  new EditText({
    id: 'height',
    inputType: 2,
    minValue: 10,
    maxValue: 300,
    maxLength: 3,
    blockedCharacterSet: '0',
    hint: 'Enter Height',
    title: 'Height (in cm)',
    family: 'bp_log',
    isMandatory: true,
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
    family: 'bp_log',
    isMandatory: true,
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new EditText({
    id: 'temperature',
    inputType: 2,
    hint: 'Temperatue',
    blockedCharacterSet: '0',
    title: 'Temperature (in °c)',
    family: 'bp_log',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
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
    totalCount: 2,
    pulseMaxValue: 300,
    pulseMinValue: 35,
    instructions: [
      'Ensure participant has rested for at least 5 minutes before capturing readings.',
      'Ensure participant is sitting calmly on a chair/stool with their feet flat on the floor, their back upright and supported.',
      `Rest the participant's arm on a flat surface at heart level.`,
      'Place the bottom of the cuff above the bend of the elbow.',
      'Take at least 2 readings (on separate arms of the participant) with a gap/break of 1 minute between the two readings and record both results.'
    ],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true,
      instructions: true,
      totalCount: true,
      minValue: true,
      maxValue: true,
      pulseMinValue: true,
      pulseMaxValue: true
    }
  }),
  new CardView({ id: 'glucose_log', title: 'Blood Glucose' }),
  new EditText({
    id: 'blood_glucose',
    inputType: 8192,
    maxLength: 4,
    maxValue: 16.7,
    minValue: 0.6,
    hint: 'Enter Glucose Reading',
    title: 'Blood Glucose (mmol/L)',
    family: 'glucose_log',
    condition: [{ lengthGreaterThan: 0, targetId: 'last_meal_time', enabled: true }],
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
  new TimeView({ id: 'last_meal_time', isEnabled: false, title: 'Time of Last Meal', family: 'glucose_log' }),
  new EditText({
    id: 'hba1c',
    inputType: 8192,
    hint: 'Enter HbA1c Reading',
    title: 'HbA1c (mmol/mol)',
    family: 'glucose_log',
    customizableFields: {
      title: true,
      isSummary: true,
      isMandatory: true,
      maxLength: true
    }
  }),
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
      family: true,
      isMandatory: true,
      isSummary: true,
      title: true,
      isEnabled: true
    }
  }),
  new Button({ title: 'Submit', id: 'btnSubmit', action: 'formSubmission' })
];

export default assessmentFormData;
