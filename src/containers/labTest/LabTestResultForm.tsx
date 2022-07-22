import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToCaptilize, required, normalizePhone } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import { fetchTimezoneListRequest, fetchCountryListRequest } from '../../store/user/actions';
import { timezoneListSelector } from '../../store/user/selectors';
import PlusIcon from '../../assets/images/plus_blue.svg';
import CloseIcon from '../../assets/images/close-red.svg';
import TickIcon from '../../assets/images/tick.svg';
import RangesIcon from '../../assets/images/ranges.svg';

import { ILabResult, ILabResultUnit, ILabTestFormValues } from '../../store/labTest/types';
import { saveLabResultUnitListRequest } from '../../store/labTest/actions';
import CustomTooltip from '../../components/tooltip';

import Modal from '../../components/modal/ModalForm';
import LabTestResultUnitForm from './LabTestResultUnitForm';
import arrayMutators from 'final-form-arrays';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';

export interface IUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  timezone: { _id: string; description: string };
  gender: string;
  country: { country_code: string };
}

interface ILabtestResultFormProps {
  form: FormApi<any>;
  initialEditValue?: any;
  disableOptions?: boolean;
  isEdit?: boolean;
  checkDuplicateValidation?: (data: ICheckDuplicateValidation) => void;
  previousFieldValue?: ILabTestFormValues;
  internalFormState?: Array<{ isValueChanged: boolean; isValid: boolean }>;
  setPreviousFieldValue?: (value: ILabTestFormValues | null, index: number, isRemove?: boolean) => void;
  setInternalFormState?: (
    value: { isValueChanged: boolean; isValid: boolean } | null,
    index: number,
    isRemove?: boolean
  ) => void;
}

export interface ICheckDuplicateValidation {
  fields: any;
  index: number;
  isFirstChild: boolean;
  initialValue?: Partial<ILabResult>;
  isUpdate?: boolean;
  isSubmitted?: boolean;
  submitCb?: () => void;
}

export interface ICheckUnitsDuplicateValidation {
  fields: any;
  index: number;
  isFirstChild: boolean;
  initialValue?: Partial<ILabResultUnit>;
  isUpdate?: boolean;
  isSubmitted?: boolean;
  submitCb?: () => void;
  finalSubmit?: boolean;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const LabTestResultForm = ({
  form,
  initialEditValue,
  disableOptions = false,
  isEdit,
  checkDuplicateValidation,
  previousFieldValue,
  internalFormState,
  setPreviousFieldValue,
  setInternalFormState
}: ILabtestResultFormProps): React.ReactElement => {
  const formName = 'lab_results';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<ILabResult>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [{}],
    []
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<any>>>(() => [initialEditValue], []);

  const timezoneList = useSelector(timezoneListSelector);
  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    dispatch(fetchCountryListRequest());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Detects the existing field value changes and updates the internal form state accordingly
   */
  const detectFieldChange = useCallback(
    (value: any, index: number) => {
      if (previousFieldValue?.lab_results?.length && previousFieldValue?.lab_results[index] !== undefined) {
        const isValueChanged = !Object.values(previousFieldValue?.lab_results[index].name).includes(value);
        setInternalFormState?.({ isValueChanged, isValid: !isValueChanged }, index);
      } else {
        setInternalFormState?.({ isValueChanged: false, isValid: false }, index);
      }
    },
    [previousFieldValue, setInternalFormState]
  );

  // checks if current row has any form validation errors
  const checkIfFieldValid = (index: number) => {
    return form.getState().errors?.lab_results?.[index] === undefined;
  };

  /**
   * Removes the current row by index
   */
  const onRemoveFormRow = useCallback(
    (fields: any, index: number) => {
      setPreviousFieldValue?.(null, index, true);
      setInternalFormState?.(null, index, true);
      fields.remove(index);
    },
    [setInternalFormState, setPreviousFieldValue]
  );

  /**
   * Reverts the changes made on the existing field values
   */
  const onResetEditChanges = useCallback(
    (fields: any, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...previousFieldValue?.lab_results?.[index] });
      setInternalFormState?.({ isValueChanged: false, isValid: true }, index);
    },
    [form.mutators, previousFieldValue, setInternalFormState]
  );

  /****    Result Unit Modal Section     ******/

  const [resultUnit, setResultUnit] = useState<any>({ open: false, selectedLabResult: {} });
  const [addLabResultUnitForm, setAddLabResultUnitForm] = useState({
    previousFieldValue: {} as any,
    internalFormState: [] as Array<{ isValueChanged: boolean; isValid: boolean }>
  });

  // memoizing the initial value to prevent infinite render cycles
  const initialUnitValue = useMemo<Array<Partial<ILabResultUnit>>>(() => [{}], []);

  const openUnitRangeModal = useCallback(({ value }: any, index: number) => {
    setResultUnit((prevState: any) => ({
      ...prevState,
      open: true,
      selectedLabResult: value[index] || {}
    }));
  }, []);

  const closeUnitRangeModal = useCallback(() => {
    setResultUnit((prevState: any) => ({
      ...prevState,
      open: false,
      selectedLabResult: {}
    }));
  }, []);

  /**
   * Sets the new field row value or Removes the specific field row values by index
   */
  const setUnitsPreviousFieldValue = useCallback(
    (value: ILabResultUnit | null, index: number, isRemove = false) => {
      const newFieldValues = addLabResultUnitForm.previousFieldValue.lab_result_units
        ? [...addLabResultUnitForm.previousFieldValue.lab_result_units]
        : [];
      if (isRemove) {
        newFieldValues.splice(index, 1);
      } else if (!isRemove && value) {
        newFieldValues[index] = value;
      }
      setAddLabResultUnitForm((previous) => ({
        ...previous,
        previousFieldValue: { ...previous.previousFieldValue, lab_result_units: newFieldValues }
      }));
    },
    [addLabResultUnitForm]
  );

  /**
   * Sets the new form state for value changes and validation or Removes the specific state by index
   */
  const setUnitsInternalFormState = useCallback(
    (value: { isValueChanged: boolean; isValid: boolean } | null, index: number, isRemove = false) => {
      const valueUpdates = [...addLabResultUnitForm.internalFormState];
      if (isRemove) {
        valueUpdates.splice(index, 1);
      } else if (!isRemove && value) {
        valueUpdates[index] = value;
      }
      setAddLabResultUnitForm((previous: any) => ({
        ...previous,
        internalFormState: [...valueUpdates]
      }));
    },
    [addLabResultUnitForm]
  );

  /**
   * This function checks for duplicate data validation with existing form values and existing values in database
   */
  const checkUnitsDuplicateValidation = useCallback(
    ({
      fields,
      index,
      isFirstChild,
      isUpdate = false,
      isSubmitted = false,
      submitCb,
      finalSubmit = false
    }: ICheckUnitsDuplicateValidation): boolean => {
      const currentRecord = fields.value[index];
      // contains all the field values except the value of current index to check for duplicates.
      const oldRecords = fields.value.filter((_record: ILabResultUnit, fieldIndex: number) => fieldIndex !== index);

      // checks if current row values exists in the previous row values in the form
      const isRecordExists = oldRecords.some((record: any) => {
        let result: boolean;
        try {
          result = record.unit?._id === currentRecord.unit?._id;
        } catch {
          result = false;
        }
        return result;
      });
      if (isRecordExists && !isFirstChild) {
        // shows popup if duplicate values entered in the form
        toastCenter.error(
          APPCONSTANTS.OOPS,
          APPCONSTANTS.RESULT_UNIT_REENTERED_ERROR.replace('this unit', `"${currentRecord.unit?.unit}"`)
        );
      } else if (isFirstChild || !isRecordExists) {
        // no duplicates found in the database
        if (!isUpdate && !isSubmitted && !isRecordExists) {
          fields.push({ ...initialUnitValue[0] });
        }
        setUnitsPreviousFieldValue(fields.value[index], index);
        setUnitsInternalFormState({ isValueChanged: false, isValid: true }, index);
        // if submitted and no duplicates found then the below callback
        submitCb?.();
        if (finalSubmit) {
          return true;
        }
      }
      return false;
    },
    [initialUnitValue, setUnitsInternalFormState, setUnitsPreviousFieldValue]
  );

  const handleSubmitResultUnit = useCallback(
    (form: any) => {
      const isValid = checkUnitsDuplicateValidation({
        fields: { value: form.lab_result_units },
        index: form?.lab_result_units?.length - 1,
        isFirstChild: form?.lab_result_units?.length === 1,
        isUpdate: false,
        isSubmitted: true,
        finalSubmit: true
      });
      if (!isValid) return;
      let data: ILabResultUnit[] = Object.assign([], form.lab_result_units || []);
      data = data.map((item: any) => ({ ...item, unit: item.unit?._id }));
      dispatch(saveLabResultUnitListRequest({ data }));
    },
    [checkUnitsDuplicateValidation, dispatch]
  );

  /**
   * Renderer for result unit Add Edit Form
   * @param values
   */
  const unitFormRederer = (form?: FormApi<any>) => {
    return (
      <LabTestResultUnitForm
        form={form as FormApi<any>}
        disableOptions={false}
        previousFieldValue={addLabResultUnitForm.previousFieldValue}
        setPreviousFieldValue={setUnitsPreviousFieldValue}
        setInternalFormState={setUnitsInternalFormState}
        checkDuplicateValidation={checkUnitsDuplicateValidation}
        initialValue={initialUnitValue}
      />
    );
  };

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'row', minWidth: '100%' }}>
        <div className='col-4'>
          <label>
            Result Name<span className='input-asterisk'>*</span>
          </label>
        </div>
        <div className='col-2' style={{ paddingLeft: 'calc(var(--bs-gutter-x) * .5)' }}>
          <label>Order</label>
        </div>
      </div>
      <FieldArray name={formName} initialValue={isEdit ? initialEditData : initialValue}>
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
                <div className='row'>
                  <Field name={`${name}._id`} render={() => null} />{' '}
                  {/** A hidden field to store user' id if user is auto populated */}
                  <div className='col-4'>
                    <Field
                      name={`${name}.name`}
                      type='text'
                      validate={composeValidators(required)}
                      format={convertToCaptilize}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <>
                          <TextInput
                            {...input}
                            isShowLabel={false}
                            errorLabel='result name'
                            error={(meta.touched && meta.error) || undefined}
                            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                              input.onChange(event);
                              const timerId = 0;
                              clearTimeout(timerId);
                              setTimeout(() => detectFieldChange(event.target.value, index), 500);
                            }}
                          />
                        </>
                      )}
                    />
                  </div>
                  <div className='col-2'>
                    <Field
                      name={`${name}.display_order`}
                      type='text'
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={false}
                          required={false}
                          label='Order'
                          errorLabel='order'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className='col-1 d-flex'>
                    {!disableOptions && isEdit && (
                      <div style={{ height: '2.5rem', display: 'flex', alignItems: 'center' }}>
                        <div
                          className='danger-text lh-1dot25 pointer '
                          onClick={() => openUnitRangeModal(fields, index)}
                        >
                          <CustomTooltip title='Units'>
                            <img className='me-0dot5' src={RangesIcon} alt='ranges-icon' />
                          </CustomTooltip>
                        </div>
                      </div>
                    )}
                    <div style={{ height: '2.5rem', display: 'flex', alignItems: 'center' }}>
                      {!disableOptions && (
                        <div className='d-flex flex-row'>
                          {/* plus icon to add a new field row and checks for duplicate validation */}
                          {isLastChild && (
                            <>
                              {!isFirstChild && (
                                <div
                                  className='danger-text lh-1dot25 pointer'
                                  onClick={() => onRemoveFormRow(fields, index)}
                                >
                                  <CustomTooltip title='Delete'>
                                    <img className='me-0dot5' src={BinIcon} alt='delete-icon' />
                                  </CustomTooltip>
                                </div>
                              )}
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
      {resultUnit.open && (
        <Modal
          show={resultUnit.open}
          title={`${resultUnit?.selectedLabResult?.name || ''}`}
          cancelText='Cancel'
          submitText='Submit'
          size='modal-xl'
          handleCancel={closeUnitRangeModal}
          handleFormSubmit={handleSubmitResultUnit}
          render={unitFormRederer}
          mutators={{ ...arrayMutators }}
        />
      )}
    </>
  );
};

export default LabTestResultForm;
