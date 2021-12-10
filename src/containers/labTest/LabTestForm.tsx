import React from 'react';
import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import { convertToNumber, required } from '../../utils/validation';
import SelectInput from '../../components/formFields/SelectInput';
import APPCONSTANTS from '../../constants/appConstants';

import styles from './LabTestForm.module.scss';

export const genderDropdownMenuItems = [...APPCONSTANTS.GENDER_OPTIONS, { label: 'All', value: 'All' }];

/**
 * Renders the field for Lab test detail
 * @returns {React.ReactElement}
 */
function LabTestForm(props: {
  editLabTestForm: boolean;
  name: string;
  isEdit?: boolean;
  children?: React.ReactElement;
  isLastChild?: any;
}): React.ReactElement {
  return (
    <section className={styles.section}>
      <div className='row gx-1dot25'>
        <div className={`col-md-6 col-12 ${props.editLabTestForm ? '' : 'col-lg-3'}`}>
          <Field
            name={`${props.name}.name`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <TextInput
                {...input}
                label='Name'
                errorLabel='name'
                disabled={props.isEdit}
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
        <div className={`col-md-6 col-12 ${props.editLabTestForm ? '' : 'col-lg-3'}`}>
          <Field
            name={`${props.name}.unit`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <TextInput
                {...input}
                label='Unit Of Test'
                errorLabel='unit of test'
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
        <div className={`col-md-6 col-12 ${props.editLabTestForm ? '' : 'col-lg-2'}`}>
          <Field
            name={`${props.name}.gender`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <SelectInput
                {...(input as any)}
                label='Gender'
                errorLabel='gender'
                labelKey='label'
                valueKey='value'
                options={genderDropdownMenuItems}
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
        <div className={`${props.editLabTestForm ? 'col-lg-3' : 'col-lg-2'} col-md-3 col-6`}>
          <Field name={`${props.name}.minimum_value`} type='text' validate={required} parse={convertToNumber}>
            {({ input, meta }) => (
              <TextInput
                {...input}
                className='form-control justify-content-center mw-100'
                errorLabel='min value'
                label='Min Value'
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          </Field>
        </div>
        <div className={`${props.editLabTestForm ? 'col-lg-3' : 'col-lg-2'} col-md-3 col-6 ${styles.maxValue}`}>
          <Field
            name={`${props.name}.maximum_value`}
            type='text'
            validate={required}
            parse={convertToNumber}
            render={({ input, meta }) => (
              <TextInput
                {...input}
                className='form-control justify-content-center mw-100'
                label='Max Value'
                errorLabel='max value'
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
      </div>
      {!props.editLabTestForm && <div className={styles.icon}>{props.children}</div>}
    </section>
  );
}

export default LabTestForm;
