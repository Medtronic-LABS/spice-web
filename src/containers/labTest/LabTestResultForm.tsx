import { FormApi } from 'final-form';
import React, { useCallback, useEffect, useMemo } from 'react';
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

import { ILabResult, ILabTestFormValues } from '../../store/labTest/types';
import CustomTooltip from '../../components/tooltip';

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
    </>
  );
};

export default LabTestResultForm;
