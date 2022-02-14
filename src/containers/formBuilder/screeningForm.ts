import Age from './views/age';
import BP from './views/bp';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import MentalHealthView from './views/mentalHealthView';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';
import TextLabel from './views/textLabel';

const screeningFormData = [
  new CardView({
    id: 'bioDataParticipants',
    title: 'Bio Data'
  }),
  new EditText({
    id: 'first_name',
    hint: 'Enter First Name',
    title: 'First Name',
    family: 'bioDataParticipants',
    inputType: 96,
    isSummary: true,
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
    isSummary: true,
    inputType: 96,
    title: 'Middle Name',
    family: 'bioDataParticipants',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'last_name',
    hint: 'Enter Last Name',
    title: 'Last Name',
    isSummary: true,
    inputType: 96,
    family: 'bioDataParticipants',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'national_id',
    hint: 'Enter National ID',
    title: 'National ID',
    isSummary: true,
    family: 'bioDataParticipants',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true, maxLength: true }
  }),
  new EditText({
    id: 'phone_number',
    hint: 'Enter Mobile Number',
    maxLength: 9,
    errorMessage: 'The number entered should consist 9 digits',
    isSummary: true,
    inputType: 2,
    title: 'Mobile Number',
    family: 'bioDataParticipants',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true, maxLength: true }
  }),
  new Spinner({
    id: 'phone_number_category',
    hint: 'Choose Type',
    defaultValue: 'personal',
    title: 'Mobile Number Category',
    family: 'bioDataParticipants',
    isMandatory: true,
    optionsList: [
      {
        name: 'Personal',
        id: 'personal'
      },
      {
        name: 'Family Member',
        id: 'family_member'
      },
      {
        name: 'Friend',
        id: 'friend'
      },
      {
        name: 'CHV',
        id: 'chv'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'landmark',
    hint: 'Enter Landmark',
    title: 'Landmark',
    isSummary: true,
    family: 'bioDataParticipants',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new CardView({
    id: 'biometricsParticipants',
    title: 'Biometrics'
  }),
  new RadioGroup({
    id: 'gender',
    isSummary: true,
    title: 'Gender',
    family: 'biometricsParticipants',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'Male',
        id: 'male'
      },
      {
        name: 'Female',
        id: 'female'
      },
      {
        name: 'Non-Binary',
        id: 'non_binary'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true, optionsList: true }
  }),
  new Age({
    id: 'age',
    isMandatory: true,
    isSummary: true,
    disableFutureDate: true,
    family: 'biometricsParticipants',
    title: 'Age',
    customizableFields: {
      maxValue: true,
      isMandatory: true,
      isSummary: true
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
    family: 'biometricsParticipants',
    customizableFields: { isMandatory: true, isSummary: true }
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
    family: 'biometricsParticipants',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new RadioGroup({
    id: 'tobacco_usage',
    family: 'biometricsParticipants',
    title: 'Are you a regular smoker or have you been a regular smoker in the past 12 months?',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'Yes',
        id: 'yes'
      },
      {
        name: 'No',
        id: 'no'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new CardView({
    id: 'pressureParticipants',
    title: 'Blood Pressure'
  }),
  new RadioGroup({
    id: 'htn_diagnosis',
    family: 'pressureParticipants',
    title: 'Have you been diagnosed with High Blood Pressure or Hypertension before?',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'Yes',
        id: 'yes'
      },
      {
        name: 'No',
        id: 'no'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new BP({
    id: 'bp',
    maxLength: 3,
    title: 'Blood Pressure',
    family: 'pressureParticipants',
    isMandatory: true,
    isSummary: true,
    maxValue: 300,
    minValue: 50,
    pulseMaxValue: 300,
    pulseMinValue: 35,
    instructions: [
      'Ensure participant has reseted for atleast 5 minutes before capturing readings.',
      'Ensure participant is sitting calmly on a chair/stool with their feet flat on the floor, their back upright and supported.',
      `Rest the participant's arm on a flat surface at heart level.`,
      'Place the bottom of the cuff above the bend of the elbow.',
      'Take at lease 2 readings (on separate arms of the participant) with a gap/break of 1 minute between the two readings and record both results.'
    ],
    customizableFields: { isMandatory: true, isSummary: true, instructions: true }
  }),
  new CardView({
    id: 'glucoseParticipants',
    title: 'Blood Glucose'
  }),
  new RadioGroup({
    id: 'diabetic_diagnosis',
    isMandatory: true,
    family: 'glucoseParticipants',
    title: 'Have you been diagnosed with High Blood Sugar or Diabetes before?',
    orientation: 0,
    optionsList: [
      {
        name: 'Yes',
        id: 'yes'
      },
      {
        name: 'No',
        id: 'no'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'blood_glucose',
    inputType: 2,
    maxLength: 4,
    hint: 'Enter Glucose Reading',
    title: 'Blood Glucose (mg/dL)',
    family: 'glucoseParticipants',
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
    family: 'glucoseParticipants',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new CardView({
    id: 'healthParticipants',
    title: 'Mental Health'
  }),
  new TextLabel({
    family: 'healthParticipants',
    id: 'health_text',
    title: 'Over the last 2 weeks, how often have you been bothered by the following problems?'
  }),
  new MentalHealthView({
    title: 'Mental Health',
    family: 'healthParticipants',
    id: 'mental_health',
    optionsList: [
      {
        name: 'Feeling nervous anxious or on edge',
        isMandatory: true,
        id: 'feeling_nervous_anxious_or_on_edge',
        optionsList: [
          {
            name: 'Not at all',
            value: '1',
            id: 'not_at_all'
          },
          {
            name: 'Several days',
            value: '2',
            id: 'several_days'
          },
          {
            name: 'More than half the days',
            value: '3',
            id: 'more_than_half_the_days'
          },
          {
            name: 'Nearly every day',
            value: '4',
            id: 'nearly_every_day'
          }
        ]
      },
      {
        name: 'Not being able to stop or control worrying',
        isMandatory: true,
        id: 'not_being_able_to_stop_or_control_worrying',
        optionsList: [
          {
            name: 'Not at all',
            value: '1',
            id: 'not_at_all'
          },
          {
            name: 'Several days',
            value: '2',
            id: 'several_days'
          },
          {
            name: 'More than half the days',
            value: '3',
            id: 'more_than_half_the_days'
          },
          {
            name: 'Nearly every day',
            value: '4',
            id: 'nearly_every_day'
          }
        ]
      },
      {
        name: 'Little interest or pleasure in doing things',
        isMandatory: true,
        id: 'little_interest_or_pleasure_in_doing_things',
        optionsList: [
          {
            name: 'Not at all',
            value: '1',
            id: 'not_at_all'
          },
          {
            name: 'Several days',
            value: '2',
            id: 'several_days'
          },
          {
            name: 'More than half the days',
            value: '3',
            id: 'more_than_half_the_days'
          },
          {
            name: 'Nearly every day',
            value: '4',
            id: 'nearly_every_day'
          }
        ]
      },
      {
        name: 'Feeling down, depressed or hopeless',
        isMandatory: true,
        id: 'feeling_down_depressed_or_hopeless',
        optionsList: [
          {
            name: 'Not at all',
            value: '1',
            id: 'not_at_all'
          },
          {
            name: 'Several days',
            value: '2',
            id: 'several_days'
          },
          {
            name: 'More than half the days',
            value: '3',
            id: 'more_than_half_the_days'
          },
          {
            name: 'Nearly every day',
            value: '4',
            id: 'nearly_every_day'
          }
        ]
      }
    ],
    customizableFields: {
      isMandatory: true,
      isSummary: true,
      optionsList: true
    }
  }),
  new Button({
    title: 'Submit',
    id: 'btnSubmit',
    action: 'formSubmission'
  })
];

export default screeningFormData;
