import Age from './views/age';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';

const enrollmentFormData = [
  new CardView({
    id: 'bio_data',
    title: 'Bio Data'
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
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'last_name',
    hint: 'Enter Last Name',
    title: 'Last Name',
    isSummary: true,
    inputType: 96,
    family: 'bio_data',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'national_id',
    hint: 'Enter National ID',
    title: 'National ID',
    isSummary: true,
    isNeedAction: true,
    family: 'bio_data',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true, maxLength: true, isNeedAction: true }
  }),
  new EditText({
    id: 'phone_number',
    hint: 'Enter Mobile Number',
    maxLength: 9,
    contentLength: 9,
    errorMessage: 'The number entered should consist 9 digits.',
    isSummary: true,
    inputType: 3,
    title: 'Mobile Number',
    family: 'bio_data',
    isMandatory: true,
    customizableFields: { isMandatory: true, isSummary: true, maxLength: true }
  }),
  new Spinner({
    id: 'phone_number_category',
    hint: 'Choose Type',
    defaultValue: 'Personal',
    title: 'Mobile Number Category',
    family: 'bio_data',
    isMandatory: true,
    optionsList: [
      {
        name: 'Personal',
        id: 'Personal'
      },
      {
        name: 'Family Member',
        id: 'Family Member'
      },
      {
        name: 'Friend',
        id: 'Friend'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new Spinner({
    id: 'country',
    title: 'Country',
    dependentID: 'county',
    family: 'bio_data',
    hint: 'Select country',
    isMandatory: true,
    orientation: 0,
    localDataCache: 'country',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new Spinner({
    id: 'county',
    title: 'County',
    dependentID: 'sub_county',
    family: 'bio_data',
    hint: 'Select county',
    isMandatory: true,
    orientation: 0,
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new Spinner({
    id: 'sub_county',
    title: 'Sub County',
    family: 'bio_data',
    hint: 'Select sub county',
    isMandatory: true,
    orientation: 0,
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'landmark',
    hint: 'Enter Landmark',
    isSummary: true,
    title: 'Landmark',
    family: 'bio_data',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new Spinner({
    id: 'occupation',
    title: 'Occupation',
    family: 'bio_data',
    hint: 'Select an Occupation',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'Employed',
        id: 'employeed'
      },
      {
        name: 'Self Employed',
        id: 'self_employeed'
      },
      {
        name: 'Unemployed',
        id: 'unemployed'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new Spinner({
    id: 'level_of_education',
    title: 'Level of Education',
    family: 'bio_data',
    hint: 'Select a Level Of Education',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'No Formal Schooling',
        id: 'no_formal_schooling'
      },
      {
        name: 'Primary School Completed',
        id: 'primary_school_completed'
      },
      {
        name: 'Secondary School Completed',
        id: 'secondary_school_completed'
      },
      {
        name: 'A-level Completed',
        id: 'a_level_completed'
      },
      {
        name: 'College/University Completed',
        id: 'college_university_completed'
      },
      {
        name: 'Post Graduate degree',
        id: 'post_graduate_degree'
      },
      {
        name: 'Refused',
        id: 'refused'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new RadioGroup({
    id: 'insurance_status',
    isSummary: true,
    title: 'Health Insurance Status',
    family: 'bio_data',
    isMandatory: false,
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
    condition: [
      {
        eq: 'Yes',
        targetId: 'insurance_type',
        visibility: 'visible'
      },
      {
        eq: 'Yes',
        targetId: 'insurance_id',
        visibility: 'visible'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true, optionsList: true }
  }),
  new Spinner({
    id: 'insurance_type',
    title: 'Health Insurance Type',
    family: 'bio_data',
    hint: 'Select a health insurance type',
    isMandatory: false,
    visibility: 'gone',
    orientation: 0,
    optionsList: [
      {
        name: 'NHIF',
        id: 'nhif'
      },
      {
        name: 'Makueni Care',
        id: 'makueni_care'
      },
      {
        name: 'Other',
        id: 'Other'
      }
    ],
    condition: [
      {
        eq: 'Other',
        targetId: 'other_insurance',
        visibility: 'visible'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true, optionsList: true }
  }),
  new EditText({
    id: 'other_insurance',
    hint: 'Enter Health Insurance Type',
    isSummary: true,
    visibility: 'gone',
    title: 'Please specify the Health Insurance type',
    family: 'bio_data',
    isMandatory: false,
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new EditText({
    id: 'insurance_id',
    hint: 'Enter Health Insurance ID',
    isSummary: true,
    isMandatory: false,
    visibility: 'gone',
    title: 'Health Insurance ID',
    family: 'bio_data',
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new CardView({
    id: 'bio_metrics',
    title: 'Biometrics'
  }),
  new RadioGroup({
    id: 'gender',
    isSummary: true,
    title: 'Gender',
    family: 'bio_metrics',
    isMandatory: true,
    orientation: 0,
    optionsList: [
      {
        name: 'Male',
        id: 'Male'
      },
      {
        name: 'Female',
        id: 'Female'
      },
      {
        name: 'Non-Binary',
        id: 'Non-Binary'
      }
    ],
    condition: [
      {
        eq: 'Female',
        targetId: 'is_patient_pregnant',
        visibility: 'visible'
      }
    ],
    customizableFields: { isMandatory: true, isSummary: true }
  }),
  new RadioGroup({
    id: 'is_patient_pregnant',
    title: 'Is patient pregnant?',
    family: 'bio_metrics',
    visibility: 'gone',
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
  new Age({
    id: 'dob_details',
    isMandatory: true,
    isSummary: true,
    disableFutureDate: true,
    family: 'bio_metrics',
    title: 'Age',
    customizableFields: {
      maxValue: true,
      isMandatory: true,
      isSummary: true
    }
  }),
  new RadioGroup({
    id: 'is_regular_smoker',
    family: 'bio_metrics',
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
  new Button({
    title: 'Submit',
    id: 'btnSubmit',
    action: 'formSubmission'
  })
];

export default enrollmentFormData;
