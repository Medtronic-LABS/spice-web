import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';

import { IMedicationFormValues } from './AddMedication';
import TextInput from '../../components/formFields/TextInput';
import { composeValidators, required, validateEntityName } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import SelectInput from '../../components/formFields/SelectInput';

import styles from './AddMedication.module.scss';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchClassifications,
  fetchDosageForms,
  fetchMedicationBrands,
  removeMedicationBrands
} from '../../store/medication/actions';
import {
  getBrandsLoadingSelector,
  getClassificationsLoadingSelector,
  getDosageFormsLoadingSelector,
  getMedicationBrandsSelector,
  getMedicationClassificationsSelector,
  getMedicationDosageFormsSelector,
  getMedicationLoadingSelector
} from '../../store/medication/selectors';
import { IList } from '../../store/medication/types';
import { useParams } from 'react-router';
import CustomTooltip from '../../components/tooltip';
import Loader from '../../components/loader/Loader';

export interface IMedicationDataFormValues {
  name: string;
  brand: { brand: IList };
  classification: { classification: IList };
  dosage_form: IList;
  country: string | IList;
}

interface IMedicationFormProps {
  form: FormApi<IMedicationFormValues>;
  initialEditValue?: any;
  disableOptions?: any;
}

/**
 * Form for medication creation
 * @param param0
 * @returns {React.ReactElement}
 */
const MedicationForm = ({ form, initialEditValue, disableOptions }: IMedicationFormProps): React.ReactElement => {
  const formName = 'medication';
  const { regionId: countryId }: { regionId: string } = useParams();

  const dispatch = useDispatch();
  const classificationOptions = useSelector(getMedicationClassificationsSelector);
  const brandOptions = useSelector(getMedicationBrandsSelector);
  const dosageFormOptions = useSelector(getMedicationDosageFormsSelector);
  const isLoading = useSelector(getMedicationLoadingSelector);
  const isClassificationsLoading = useSelector(getClassificationsLoadingSelector);
  const isBrandsLoading = useSelector(getBrandsLoadingSelector);
  const isDosageFormsLoading = useSelector(getDosageFormsLoadingSelector);

  const initialValue = useMemo<Array<Partial<IMedicationDataFormValues>>>(
    () => [
      {
        name: '',
        country: countryId
      }
    ],
    [countryId]
  );

  /**
   * initial value for Medication edit
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<IMedicationDataFormValues>>>(() => [{ ...initialEditValue }], []);

  const resetBrandField = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}].brand`);
      fields.update(index, { ...form.getState().values.medication[index], brand: undefined });
    },
    [form]
  );

  useEffect(() => {
    dispatch(fetchClassifications({ countryId }));
    if (!dosageFormOptions.length) {
      dispatch(fetchDosageForms());
    }
    const classificationId = initialEditData[0]?.classification?.classification?._id;
    if (classificationId && disableOptions) {
      dispatch(fetchMedicationBrands({ countryId, classificationId }));
    }

    /**
     * to remove the existing brand options when the component unmounts.
     */
    return () => {
      dispatch(removeMedicationBrands());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, countryId]);

  const loadBrands = useCallback(
    (value: any, fields: any, index: number) => {
      if (fields.value[index].brand) {
        resetBrandField(fields, index);
      }
      dispatch(
        fetchMedicationBrands({
          countryId,
          classificationId: value.classification._id
        })
      );
    },
    [countryId, dispatch, resetBrandField]
  );

  return (
    <>
      {isLoading && <Loader />}
      <FieldArray name={formName} initialValue={initialEditValue ? initialEditData : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className={`position-relative w-100  ${isLastChild ? '' : styles.borderBottom}`}>
                  <div
                    className={`row gx-1dot25 ${disableOptions ? 'pe-0 pb-0' : 'pe-lg-3 pb-3 pb-lg-0'} ${
                      isFirstChild ? '' : 'mt-1dot5'
                    }`}
                  >
                    <div className={`${disableOptions ? 'col-6' : 'col-6 col-lg-3'}`}>
                      <Field
                        name={`${name}.name`}
                        type='text'
                        validate={composeValidators(required, validateEntityName)}
                        render={({ input, meta }) => (
                          <TextInput
                            {...input}
                            label='Medication Name'
                            errorLabel='medication name'
                            disabled={disableOptions}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className={`${disableOptions ? 'col-6' : 'col-6 col-lg-3'}`}>
                      <Field
                        name={`${name}.classification`}
                        type='text'
                        validate={required}
                        render={(props) => (
                          <SelectInput
                            {...(props as any)}
                            label='Classification'
                            errorLabel='classification'
                            labelKey={['classification', 'name']}
                            valueKey={['classification', '_id']}
                            nestedObject={true}
                            options={classificationOptions}
                            loadingOptions={isClassificationsLoading}
                            error={(props.meta.touched && props.meta.error) || undefined}
                            onChange={(value) => loadBrands(value, fields, index)}
                          />
                        )}
                      />
                    </div>
                    <div className={`${disableOptions ? 'col-6' : 'col-6 col-lg-3'}`}>
                      <Field
                        name={`${name}.brand`}
                        type='text'
                        validate={required}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Brand'
                            errorLabel='brand'
                            labelKey={['brand', 'name']}
                            valueKey={['brand', '_id']}
                            nestedObject={true}
                            options={brandOptions}
                            loadingOptions={isBrandsLoading}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                    <div className={`${disableOptions ? 'col-6' : 'col-6 col-lg-3'}`}>
                      <Field
                        name={`${name}.dosage_form`}
                        type='text'
                        validate={required}
                        render={({ input, meta }) => (
                          <SelectInput
                            {...(input as any)}
                            label='Dosage Form'
                            errorLabel='dosage form'
                            labelKey='name'
                            valueKey='_id'
                            options={dosageFormOptions}
                            loadingOptions={isDosageFormsLoading}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        )}
                      />
                    </div>
                  </div>
                  {!disableOptions && (
                    <div className={`d-flex justify-content-center flex-row flex-lg-column ${styles.actionIcons} `}>
                      {isLastChild ? (
                        <div
                          className={`theme-text lh-1dot25 pb-lg-1 ${
                            form.getState().invalid ? 'not-allowed' : 'pointer'
                          }`}
                        >
                          <CustomTooltip title={'Add'}>
                            <div
                              className={`me-dot5 fs-1dot5 fw-bold pb-1px  ${
                                form.getState().invalid ? 'no-pointer-events' : ''
                              }`}
                              onClick={() => {
                                fields.push({ ...initialValue[0] });
                                dispatch(removeMedicationBrands());
                              }}
                            >
                              +
                            </div>
                          </CustomTooltip>
                        </div>
                      ) : (
                        <div className='danger-text lh-1dot25 pointer pb-lg-1' onClick={() => fields.remove(index)}>
                          <CustomTooltip title={'Delete'}>
                            <img className='me-dot5' src={BinIcon} alt='delete-icon' />
                          </CustomTooltip>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {isLastChild ? null : <div className='divider mx-neg-1dot25' />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default MedicationForm;
