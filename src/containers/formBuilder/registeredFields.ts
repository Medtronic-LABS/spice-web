const registeredFields = [
  {
    key: 'site',
    type: 'ID'
  },
  {
    key: 'country',
    type: 'ID'
  },
  {
    key: 'county',
    type: 'ID'
  },
  {
    key: 'sub_county',
    type: 'ID'
  },
  {
    key: 'device_Id',
    type: 'textfield'
  },
  {
    key: 'landmark',
    type: 'textfield'
  },
  {
    key: 'is_latest',
    type: 'checkbox'
  },
  {
    key: 'longitude',
    type: 'textfield'
  },
  {
    key: 'latitude',
    type: 'textfield'
  },
  {
    key: 'category',
    type: 'textfield'
  },
  {
    key: 'type',
    type: 'textfield'
  },
  {
    key: 'first_name',
    type: 'textfield'
  },
  {
    key: 'middle_name',
    type: 'textfield'
  },
  {
    key: 'last_name',
    type: 'textfield'
  },
  {
    key: 'national_id',
    type: 'textfield'
  },
  {
    key: 'phone_number_category',
    type: 'textfield'
  },
  {
    key: 'phone_number',
    type: 'textfield'
  },
  {
    key: 'gender',
    type: 'textfield'
  },
  {
    key: 'date_of_birth',
    type: 'datetime'
  },
  {
    key: 'age',
    type: 'number'
  },
  {
    key: 'ward',
    type: 'textfield'
  },
  {
    key: 'height',
    type: 'number'
  },
  {
    key: 'weight',
    type: 'number'
  },
  {
    key: 'waist_size',
    type: 'number'
  },
  {
    key: 'pulse_1',
    type: 'number'
  },
  {
    key: 'pulse_2',
    type: 'number'
  },
  {
    key: 'systolic_1',
    type: 'number'
  },
  {
    key: 'systolic_2',
    type: 'number'
  },
  {
    key: 'diastolic_1',
    type: 'number'
  },
  {
    key: 'diastolic_2',
    type: 'number'
  },
  {
    key: 'glucose_type',
    type: 'textfield'
  },
  {
    key: 'glucose_value',
    type: 'textfield'
  },
  {
    key: 'hba1c',
    type: 'number'
  },
  {
    key: 'bmi',
    type: 'number'
  },
  {
    key: 'last_meal_time',
    type: 'datetime'
  },
  {
    key: 'tobacco_usage',
    type: 'textfield'
  },
  {
    key: 'htn_diagnosis',
    type: 'textfield'
  },
  {
    key: 'diabetic_diagnosis',
    type: 'textfield'
  },
  {
    key: 'is_pregnant',
    type: 'textfield'
  },
  {
    key: 'avg_blood_pressure',
    type: 'textfield'
  },
  {
    key: 'refer_assessment',
    type: 'textfield'
  },
  {
    key: 'phq4_score',
    type: 'number'
  },
  {
    key: 'cvd_risk_level',
    type: 'textfield'
  },
  {
    key: 'cvd_risk_score',
    type: 'number'
  },
  {
    key: 'mental_health',
    type: 'object'
  },
  {
    key: 'title',
    type: 'textfield'
  },
  {
    key: 'fieldName',
    type: 'textfield'
  }
].map(({ key, type }) => ({
  value: key,
  type,
  label: key
    .split('_')
    .map((str) => str.charAt(0).toUpperCase() + str.slice(1))
    .join(' ')
}));

export default registeredFields;
