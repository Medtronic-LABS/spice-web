import { FormApi } from 'final-form';
import React, { useCallback, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';

import { IMedicationFormValues } from './AddMedication';
import TextInput from '../../components/formFields/TextInput';
import { composeValidators, required } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import SelectInput from '../../components/formFields/SelectInput';

import styles from './AddMedication.module.scss';

export interface IMedicationDataFormValues {
  name: string;
  brand: string;
  classification: string;
  dosage_form: string;
}

interface IMedicationFormProps {
  form: FormApi<IMedicationFormValues>;
}

/**
 * Form for medication creation
 * @param param0
 * @returns {React.ReactElement}
 */
const MedicationForm = ({ form }: IMedicationFormProps): React.ReactElement => {
  const formName = 'medication';
  const initialValue = useMemo<Array<Partial<IMedicationDataFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        name: '',
        brand: '',
        classification: '',
        dosage_form: ''
      }
    ],
    []
  );

  const resetMedicationForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

  // to be changed along with api
  const dropdownOptions: Array<{ label: string; value: string }> = [
    { label: 'ACE inhibitor', value: 'ace_inhibitor' },
    { label: 'Diuretic', value: 'diuretic' }
  ];

  return (
    <>
      <FieldArray name={formName} initialValue={initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className={`position-relative w-100  ${isLastChild ? '' : styles.borderBottom}`}>
                  <div className={`row gx-1dot25 pe-lg-3 pb-3 pb-lg-0 ${isFirstChild ? '' : 'mt-1dot5'}`}>
                    <div className={`col-6 col-lg-3`}>
                      <Field
                        name={`${name}.name`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            label='Name'
                            errorLabel='name'
                            placeholder='Type Medication Name'
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className='col-6 col-lg-3'>
                      <Field
                        name={`${name}.classification`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Classification'
                            placeholder='Select Classification'
                            errorLabel='classification'
                            labelKey='label'
                            valueKey='_id'
                            options={dropdownOptions}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className='col-6 col-lg-3'>
                      <Field
                        name={`${name}.brand`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Brand'
                            placeholder='Select Brand'
                            errorLabel='brand'
                            labelKey='label'
                            valueKey='_id'
                            options={dropdownOptions}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className='col-6 col-lg-3'>
                      <Field
                        name={`${name}.dosage_form`}
                        type='text'
                        validate={composeValidators(required)}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Dosage Form'
                            placeholder='Select Dosage Form'
                            errorLabel='dosage form'
                            labelKey='label'
                            valueKey='_id'
                            options={dropdownOptions}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                  </div>
                  <div className={`d-flex justify-content-center flex-row flex-lg-column ${styles.actionIcons} `}>
                    {isLastChild ? (
                      <div
                        className='theme-text lh-1dot25 pointer pb-lg-1'
                        onClick={() => fields.push({ ...initialValue[0] })}
                      >
                        <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                      </div>
                    ) : (
                      <div className='danger-text lh-1dot25 pointer pb-lg-1' onClick={() => fields.remove(index)}>
                        <img className='me-dot5' src={BinIcon} alt='' />
                      </div>
                    )}
                    <div className='theme-text lh-1dot25 pointer' onClick={() => resetMedicationForm(fields, index)}>
                      <img className='me-dot5' src={ResetIcon} alt='' />
                    </div>
                  </div>
                </div>
                {isLastChild ? null : <div className={styles.divider} />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default MedicationForm;
