import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToCaptilize, required, normalizePhone } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import PlusIcon from '../../assets/images/plus_blue.svg';
import CloseIcon from '../../assets/images/close-red.svg';
import TickIcon from '../../assets/images/tick.svg';

import { ILabResultUnit, ILabResultUnitFormValues } from '../../store/labTest/types';
import CustomTooltip from '../../components/tooltip';
import SelectInput from '../../components/formFields/SelectInput';
import { unitsLoadingSelector, unitsSelector } from '../../store/labTest/selectors';
import { fetchUnitListRequest } from '../../store/labTest/actions';
import { ICheckUnitsDuplicateValidation } from './LabTestResultForm';

interface ILabtestResultUnitFormProps {
  form: FormApi<any>;
  initialValue: Partial<ILabResultUnit>[];
  disableOptions?: boolean;
  isEdit?: boolean;
  checkDuplicateValidation?: (data: ICheckUnitsDuplicateValidation) => boolean;

  previousFieldValue?: ILabResultUnitFormValues;
  setPreviousFieldValue: (value: ILabResultUnit | null, index: number, isRemove?: boolean) => void;
  internalFormState?: Array<{ isValueChanged: boolean; isValid: boolean }>;
  setInternalFormState: (
    value: { isValueChanged: boolean; isValid: boolean } | null,
    index: number,
    isRemove?: boolean
  ) => void;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const LabTestResultUnitForm = ({
  form,
  initialValue,
  disableOptions = false,
  isEdit,
  previousFieldValue,
  setPreviousFieldValue,
  internalFormState,
  setInternalFormState,
  checkDuplicateValidation
}: ILabtestResultUnitFormProps): React.ReactElement => {
  const formName = 'lab_result_units';
  const dispatch = useDispatch();

  // // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<any>>>(() => [{}], []);

  const units = useSelector(unitsSelector);
  const unitsLoading = useSelector(unitsLoadingSelector);

  // Note: Get result units by ID and use as initialEditdata
  useEffect(() => {
    if (!units.length) {
      setTimeout(() => {
        dispatch(fetchUnitListRequest({ data: { tenant_id: '' } }));
      }, 3000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Detects the existing field value changes and updates the internal form state accordingly
   */
  const detectFieldChange = useCallback(
    (value: any, index: number) => {
      if (previousFieldValue?.lab_result_units?.length && previousFieldValue?.lab_result_units[index] !== undefined) {
        const result_unit = previousFieldValue.lab_result_units[index];
        const isValueChanged: boolean =
          !Object.values(result_unit.display_name).includes(value) || !Object.values(result_unit.unit).includes(value);
        setInternalFormState?.({ isValueChanged, isValid: !isValueChanged }, index);
      } else {
        setInternalFormState?.({ isValueChanged: false, isValid: false }, index);
      }
    },
    [previousFieldValue, setInternalFormState]
  );

  // checks if current row has any form validation errors
  const checkIfFieldValid = (index: number) => {
    return form.getState().errors?.lab_result_units?.[index] === undefined;
  };

  /**
   * Reverts the changes made on the existing field values
   */
  const onResetEditChanges = useCallback(
    (fields: any, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...previousFieldValue?.lab_result_units?.[index] });
      setInternalFormState?.({ isValueChanged: false, isValid: true }, index);
    },
    [form.mutators, previousFieldValue, setInternalFormState]
  );

  /**
   * Removes the current row by index
   */
  const onRemoveFormRow = useCallback(
    (fields: any, index: number) => {
      setPreviousFieldValue?.(null, index, true);
      setInternalFormState?.(null, index, true);
      fields.remove(index);
    },
    [setPreviousFieldValue, setInternalFormState]
  );

  return (
    <>
      <FieldArray name={formName} initialValue={isEdit ? initialEditData || [] : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            const isFieldValueChanged = internalFormState?.[index] && internalFormState[index]?.isValueChanged;
            const addNewRowEnabled = form.getState().valid && (!isFieldValueChanged || isLastChild);
            const addNewRowEnabledClass = `theme-text lh-1dot25 ${addNewRowEnabled ? 'pointer' : 'not-allowed'}`;
            const plusIconClass = `me-0dot5 ${addNewRowEnabled ? '' : 'no-pointer-events'}`;

            return (
              <span key={`form_${name}`}>
                <div className='row d-flex' style={{ verticalAlign: 'middle' }}>
                  <Field name={`${name}._id`} render={() => null} />{' '}
                  <div className='col-2'>
                    <Field
                      name={`${name}.unit`}
                      type='text'
                      validate={composeValidators(required)}
                      render={(props) => (
                        <SelectInput
                          {...(props as any)}
                          label='Unit'
                          isShowLabel={isFirstChild}
                          labelKey='unit'
                          valueKey='_id'
                          options={units}
                          loadingOptions={unitsLoading}
                          error={(props.meta.touched && props.meta.error) || undefined}
                          errorLabel='unit'
                          onChange={(value) => {
                            detectFieldChange(value, index);
                          }}
                          isModel={true}
                        />
                      )}
                    />
                  </div>
                  <div className='col-2'>
                    <Field
                      name={`${name}.minimum_value`}
                      type='text'
                      validate={composeValidators(required)}
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={isFirstChild}
                          required={true}
                          label='Min Value'
                          errorLabel='min value'
                          error={(meta.touched && meta.error) || undefined}
                          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            input.onChange(event);
                            const timerId = 0;
                            clearTimeout(timerId);
                            setTimeout(() => detectFieldChange(event.target.value, index), 500);
                          }}
                        />
                      )}
                    />
                  </div>
                  <div className='col-2'>
                    <Field
                      name={`${name}.maximum_value`}
                      type='text'
                      validate={composeValidators(required)}
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={isFirstChild}
                          required={true}
                          label='Max Value'
                          errorLabel='max value'
                          error={(meta.touched && meta.error) || undefined}
                          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            input.onChange(event);
                            const timerId = 0;
                            clearTimeout(timerId);
                            setTimeout(() => detectFieldChange(event.target.value, index), 500);
                          }}
                        />
                      )}
                    />
                  </div>
                  <div className='col-3'>
                    <Field
                      name={`${name}.display_name`}
                      type='text'
                      validate={composeValidators(required)}
                      format={convertToCaptilize}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={isFirstChild}
                          label='Display Range'
                          errorLabel='display range'
                          error={(meta.touched && meta.error) || undefined}
                          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            input.onChange(event);
                            const timerId = 0;
                            clearTimeout(timerId);
                            setTimeout(() => detectFieldChange(event.target.value, index), 500);
                          }}
                        />
                      )}
                    />
                  </div>
                  <div className='col-1'>
                    <Field
                      name={`${name}.display_order`}
                      type='text'
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={isFirstChild}
                          required={false}
                          label='Order'
                          errorLabel='order'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-1 d-flex'>
                    <div
                      style={{
                        height: '2.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        ...(isFirstChild && { paddingTop: '3rem' })
                      }}
                    >
                      {!disableOptions && (
                        <div className='d-flex flex-row'>
                          {/* plus icon to add a new field row and checks for duplicate validation */}
                          {isLastChild && (
                            <>
                              {
                                <div
                                  className='danger-text lh-1dot25 pointer'
                                  onClick={() => onRemoveFormRow(fields, index)}
                                >
                                  <CustomTooltip title='Delete'>
                                    <img className='me-0dot5' src={BinIcon} alt='delete-icon' />
                                  </CustomTooltip>
                                </div>
                              }
                              <div
                                className={addNewRowEnabledClass}
                                onClick={() => {
                                  if (addNewRowEnabled && checkDuplicateValidation) {
                                    checkDuplicateValidation({
                                      fields,
                                      index,
                                      isFirstChild,
                                      initialValue: initialValue[0],
                                      isUpdate: false
                                    });
                                  }
                                }}
                              >
                                <CustomTooltip title='Add'>
                                  <img className={plusIconClass} src={PlusIcon} alt='plus-icon' />
                                </CustomTooltip>
                              </div>
                            </>
                          )}
                          {!isLastChild && isFieldValueChanged && (
                            // shows update and reset action icons if existing field value changes
                            <div className='d-flex'>
                              {/* Reset icon: resets the existing field value changes */}
                              <div
                                className='danger-text lh-1dot25  pointer'
                                onClick={() => onResetEditChanges(fields, index)}
                              >
                                <CustomTooltip title='Reset'>
                                  <img className='me-0dot5 no-pointer-events' src={CloseIcon} alt='close-icon' />
                                </CustomTooltip>
                              </div>

                              {/* Update icon: updates the existing field value changes */}
                              <div
                                className={`danger-text lh-1dot25  ${
                                  checkIfFieldValid(index) ? 'pointer' : 'not-allowed'
                                }`}
                                onClick={() => {
                                  if (checkIfFieldValid(index) && checkDuplicateValidation) {
                                    checkDuplicateValidation({
                                      fields,
                                      index,
                                      isFirstChild,
                                      initialValue: initialValue[0],
                                      isUpdate: true
                                    });
                                  }
                                }}
                              >
                                <CustomTooltip title='Update'>
                                  <img
                                    className={`me-0dot5  ${checkIfFieldValid(index) ? '' : 'no-pointer-events'}`}
                                    src={TickIcon}
                                    alt='tick-icon'
                                  />
                                </CustomTooltip>
                              </div>
                            </div>
                          )}{' '}
                          {!isLastChild && !isFieldValueChanged && (
                            // Delete icon: removes the current field row
                            <div
                              className='danger-text lh-1dot25 pointer '
                              onClick={() => onRemoveFormRow(fields, index)}
                            >
                              <CustomTooltip title='Delete'>
                                <img className='me-0dot5' src={BinIcon} alt='delete-icon' />
                              </CustomTooltip>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default LabTestResultUnitForm;
