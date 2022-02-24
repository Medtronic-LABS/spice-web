import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import arrayMutators from 'final-form-arrays';
import { Fragment, useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { ILabTest, ILabTestForm, ILabTestFormValues } from '../../store/labTest/types';
import FormContainer from '../../components/formContainer/FormContainer';
import CustomTooltip from '../../components/tooltip';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import BinIcon from '../../assets/images/bin.svg';
import LabTestForm from './LabTestForm';
import AddLabTestIcon from '../../assets/images/info-grey.svg';
import PlusIcon from '../../assets/images/plus_blue.svg';
import CloseIcon from '../../assets/images/close-red.svg';
import TickIcon from '../../assets/images/tick.svg';

import styles from './AddLabTest.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { createLabtestRequest } from '../../store/labTest/actions';
import { labtestLoadingSelector } from '../../store/labTest/selectors';
import { validateLabTest } from '../../services/labtestAPI';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

export interface ILabTestsFormValues {
  labTests: ILabTestFormValues[];
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Renders the form for labtest create. Here there is an option to add multiple lab test at a time.
 * Also this function performs the duplicate check for each new row. After a duplication check
 * we can able to change the given details in any of row. During that circumstances the duplicate
 * check will performed once again based on user action.
 */
const AddLabTest = (props: IMatchProps): React.ReactElement => {
  const history = useHistory();
  const formName = 'labTests';
  const dispatch = useDispatch();
  const loading = useSelector(labtestLoadingSelector);
  const [internalFieldState, setInternalFieldState] = useState<Array<{ isValueChanged: boolean; isValid: boolean }>>(
    []
  );
  const [previousFieldValue, setPreviousFieldValue] = useState<ILabTestFormValues[]>([]);
  const [validationLoading, setValidationLoading] = useState<boolean>(false);

  const initialValue = useMemo<Array<Partial<ILabTestForm>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        name: '',
        is_active: true
      }
    ],
    []
  );

  /**
   * Handler for form cancel
   */
  const onCancel = () => {
    history.push(
      PROTECTED_ROUTES.labTestByRegion
        .replace(':regionId', props.match.params.regionId)
        .replace(':tenantId', props.match.params.tenantId)
    );
  };
  /**
   * Handler for form submition action
   * @param values
   */
  const onSubmit = ({ labTests }: ILabTestsFormValues) => {
    const lastChildIndex = labTests.length - 1;
    // checks if any existing field value changed and not saved
    const isChangesNotConfirmed = internalFieldState.some((value, index) => {
      if (index !== lastChildIndex) {
        return value?.isValueChanged;
      }
      return false;
    });
    if (isChangesNotConfirmed) {
      toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.UNSAVED_CHANGES_MESSAGE);
      return;
    }
    if (!internalFieldState?.[lastChildIndex]?.isValid) {
      validateDuplication({
        fields: { value: labTests },
        index: lastChildIndex,
        isUpdate: false,
        isSubmitted: true,
        callback: () => {
          // no duplicate data found so save to database
          saveLabtest(labTests);
        }
      });
    } else if (internalFieldState?.[lastChildIndex]?.isValid) {
      saveLabtest(labTests);
    }
  };

  const saveLabtest = (labTests: ILabTestFormValues[]) => {
    const data = labTests.map((labTest: ILabTestFormValues) => {
      return {
        name: labTest.name,
        is_active: labTest.is_active,
        country: props.match.params.regionId,
        tenant_id: props.match.params.tenantId
      };
    });
    dispatch(
      createLabtestRequest({
        data,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LABTEST_CREATION_SUCCESS);
          history.push(
            PROTECTED_ROUTES.labTestByRegion
              .replace(':regionId', props.match.params.regionId)
              .replace(':tenantId', props.match.params.tenantId)
          );
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_CREATION_ERROR))
      })
    );
  };

  /**
   * Sets the new field row value or Removes the specific field row values by index
   */
  const setFieldValue = useCallback(
    (value: ILabTestFormValues | null, index: number, isRemove = false) => {
      const newFieldValues = [...previousFieldValue];
      if (isRemove) {
        newFieldValues.splice(index, 1);
      } else if (!isRemove && value) {
        newFieldValues[index] = value;
      }
      setPreviousFieldValue(newFieldValues);
    },
    [previousFieldValue]
  );

  /**
   * Sets the new form state for value changes and validation or Removes the specific state by index
   */
  const setFieldState = useCallback(
    (value: { isValueChanged: boolean; isValid: boolean } | null, index: number, isRemove = false) => {
      const valueUpdates = [...internalFieldState];
      if (isRemove) {
        valueUpdates.splice(index, 1);
      } else if (!isRemove && value) {
        valueUpdates[index] = value;
      }
      setInternalFieldState(valueUpdates);
    },
    [internalFieldState]
  );

  const validateDuplication = async ({
    fields,
    index,
    isUpdate,
    isSubmitted,
    callback
  }: {
    fields: any;
    index: number;
    isUpdate?: boolean;
    isSubmitted?: boolean;
    callback?: () => void;
  }) => {
    const currentRecord = fields.value[index];
    // checks if current row values exists in the previous row values in the form
    const isRecordExists = fields.value.some((record: ILabTest, currentIdx: number) => {
      if (currentIdx !== index) {
        return record.name.toLowerCase() === currentRecord.name.toLowerCase();
      }
      return false;
    });
    if (isRecordExists) {
      toastCenter.error(
        APPCONSTANTS.OOPS,
        APPCONSTANTS.LABTEST_REENTERED_ERROR.replace('this lab test', `"${currentRecord.name}"`)
      );
    } else {
      const postData: { name: string; tenant_id: string; country: string } = {
        name: currentRecord?.name,
        country: props.match.params.regionId,
        tenant_id: props.match.params.tenantId
      };
      try {
        setValidationLoading(true);
        const response = await validateLabTest(postData);
        if (!response.data.isExists) {
          setValidationLoading(false);
          if (!isUpdate && !isSubmitted) {
            fields.push({
              ...initialValue[0]
            });
          }
          setFieldValue(fields.value[index], index);
          setFieldState({ isValueChanged: false, isValid: true }, index);
          callback?.();
        }
      } catch (e: any) {
        setValidationLoading(false);
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_EXISTS_ERROR));
      }
    }
  };

  const onRemoveFormRow = useCallback(
    (fields: any, index: number) => {
      setFieldValue?.(null, index, true);
      setFieldState?.(null, index, true);
      fields.remove(index);
    },
    [setFieldValue, setFieldState]
  );

  const onResetEditChanges = useCallback(
    (fields: any, index: number) => {
      fields.update(index, { ...previousFieldValue?.[index] });
      setFieldState?.({ isValueChanged: false, isValid: true }, index);
    },
    [previousFieldValue, setFieldState]
  );

  const detectFieldChange = useCallback(
    (value: string, index: number) => {
      if (previousFieldValue?.[index] !== undefined) {
        const isValueChanged = !(previousFieldValue[index].name === value);
        setFieldState?.({ isValueChanged, isValid: !isValueChanged }, index);
      } else {
        setFieldState?.({ isValueChanged: false, isValid: false }, index);
      }
    },
    [previousFieldValue, setFieldState]
  );

  return (
    <>
      {(loading || validationLoading) && <Loader />}
      <div className={styles.addLabtestContainer}>
        <div className={`${styles.addLabtestWrapper} mx-auto pb-3dot125`}>
          <Form
            onSubmit={onSubmit}
            mutators={{
              ...arrayMutators
            }}
            render={({ handleSubmit, form }: FormRenderProps<ILabTestsFormValues>) => {
              return (
                <form onSubmit={handleSubmit}>
                  <div className='row'>
                    <div className='col-12'>
                      <FormContainer label='Basic Details' icon={AddLabTestIcon}>
                        <FieldArray name={formName} initialValue={initialValue}>
                          {({ fields }) =>
                            fields.map((name, index) => {
                              const isLastChild = (fields?.length || 0) === index + 1;
                              const isFirstChild = !index;
                              const isFieldValueChanged =
                                internalFieldState?.[index] &&
                                internalFieldState[index]?.isValueChanged &&
                                !isLastChild;
                              const addNewRowEnabled = form.getState().valid && !isFieldValueChanged;
                              const checkIfFieldValid = (currentIdx: number) =>
                                form.getState().errors?.labTests?.[currentIdx] === undefined;
                              return (
                                <Fragment key={name}>
                                  <LabTestForm
                                    name={name}
                                    detectFieldChange={detectFieldChange}
                                    index={index}
                                    isFirstChild={isFirstChild}
                                  >
                                    <div className='d-flex justify-content-center flex-row flex-lg-column'>
                                      {isLastChild ? (
                                        <div
                                          className={`${styles.actionIcons} ${
                                            isFirstChild ? styles.actionIconTop : ''
                                          }`}
                                        >
                                          <div
                                            className={`theme-text lh-1dot25 pb-lg-1 ${
                                              addNewRowEnabled ? 'pointer' : 'not-allowed'
                                            }`}
                                            onClick={() => {
                                              if (addNewRowEnabled) {
                                                validateDuplication({
                                                  fields,
                                                  index,
                                                  isUpdate: false
                                                });
                                              }
                                            }}
                                          >
                                            <CustomTooltip title='Add'>
                                              <img
                                                className={`me-dot5 ${addNewRowEnabled ? '' : 'no-pointer-events'}`}
                                                src={PlusIcon}
                                                alt='plus-icon'
                                              />
                                            </CustomTooltip>
                                          </div>
                                          {!isFirstChild && (
                                            <div
                                              className={`danger-text lh-1dot25 pointer pb-lg-1`}
                                              onClick={() => onRemoveFormRow(fields, index)}
                                            >
                                              <CustomTooltip title='Delete'>
                                                <img className='me-dot5' src={BinIcon} alt='delete-icon' />
                                              </CustomTooltip>
                                            </div>
                                          )}
                                        </div>
                                      ) : isFieldValueChanged ? (
                                        <div className={`${styles.updateIcons}`}>
                                          <div
                                            className='danger-text lh-1dot25 pb-lg-1 pointer'
                                            onClick={() => {
                                              form.mutators?.resetFields?.(`${formName}[${index}]`);
                                              onResetEditChanges(fields, index);
                                            }}
                                          >
                                            <CustomTooltip title='Reset'>
                                              <img
                                                className='me-dot5 no-pointer-events'
                                                src={CloseIcon}
                                                alt='close-icon'
                                              />
                                            </CustomTooltip>
                                          </div>

                                          <div
                                            className={`danger-text lh-1dot25 pb-lg-1 ${
                                              checkIfFieldValid(index) ? 'pointer' : 'not-allowed'
                                            }`}
                                            onClick={() => {
                                              if (checkIfFieldValid(index)) {
                                                validateDuplication({
                                                  fields,
                                                  index,
                                                  isUpdate: true
                                                });
                                              }
                                            }}
                                          >
                                            <CustomTooltip title='Update'>
                                              <img
                                                className={`me-dot5  ${
                                                  checkIfFieldValid(index) ? '' : 'no-pointer-events'
                                                }`}
                                                src={TickIcon}
                                                alt='tick-icon'
                                              />
                                            </CustomTooltip>
                                          </div>
                                        </div>
                                      ) : (
                                        <div
                                          className={`danger-text lh-1dot25 pointer pb-lg-1 ${styles.actionIcons} ${styles.actionIconTop}`}
                                          onClick={() => onRemoveFormRow(fields, index)}
                                        >
                                          <CustomTooltip title='Delete'>
                                            <img className='me-dot5' src={BinIcon} alt='delete-icon' />
                                          </CustomTooltip>
                                        </div>
                                      )}
                                    </div>
                                  </LabTestForm>
                                  {isLastChild ? null : <div className={styles.divider} />}
                                </Fragment>
                              );
                            })
                          }
                        </FieldArray>
                      </FormContainer>
                    </div>
                  </div>
                  <div className='col-12 mt-1dot25 d-flex'>
                    <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
                      Cancel
                    </button>
                    <button type='submit' className='btn primary-btn px-1dot75'>
                      Submit
                    </button>
                  </div>
                </form>
              );
            }}
          />
        </div>
      </div>
    </>
  );
};

export default AddLabTest;
