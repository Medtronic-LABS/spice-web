import React, { useCallback, useMemo, useRef } from 'react';
import { Field } from 'react-final-form';
import { FormApi } from 'final-form';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToCaptilize, required, validateEntityName } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import PlusIcon from '../../assets/images/plus_blue.svg';
import CustomTooltip from '../../components/tooltip';
import { FieldArray } from 'react-final-form-arrays';
import { ILabTestFormValues } from '../../store/labTest/types';
import ReorderContainer from '../../components/reorder/ReorderContainer';
import ReorderItem from '../../components/reorder/ReorderItem';
import Checkbox from '../../components/formFields/Checkbox';

import styles from './AddLabTest.module.scss';

interface ILabTestFormProps {
  form: FormApi<ILabTestFormValues>;
  isEdit: boolean;
  isValid: boolean;
}

/**
 * Renders the field for Lab test detail
 * @returns {React.ReactElement}
 */
function LabTestForm({ form, isEdit, isValid }: ILabTestFormProps): React.ReactElement {
  const formName = 'lab_results';
  const initialValue = useMemo<Array<Partial<{ name: string; display_order: null | number }>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => form?.getState()?.values?.[formName] || [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const idRefs = useRef<number[]>(
    (() => {
      return initialValue.map((temp, i) => new Date().getTime() + i);
    })()
  );
  const fieldsRef = useRef<any>();
  const orderRef = useRef<{ [k: string]: number }>({});

  const onReorder = useCallback((order: { [itemId: string]: number }) => {
    orderRef.current = order;
    idRefs.current.forEach((itemId: number, i: number) => {
      form?.change(`${formName}[${i}].display_order` as keyof ILabTestFormValues, String(order[itemId] ?? ''));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRemoveFormRow = useCallback((fields: any, index: number) => {
    idRefs.current = idRefs.current.filter((id) => idRefs.current[index] !== id);
    fields.remove(index);
  }, []);

  const error = (() => {
    const { errors, touched = {} } = form?.getState() || {};
    const labtestErrors = errors?.[formName] || [];
    let temp = '';
    for (const i of labtestErrors as any[]) {
      if (i?.name?.trim() === 'Please enter' && touched[`${formName}[${labtestErrors.indexOf(i)}].name`]) {
        temp = `Please enter lab test result`;
        break;
      }
      if (
        i?.name?.trim().includes('duplicate') &&
        i?.name
          ?.trim()
          .split('_')
          .slice(1)
          .reduce((acc: boolean, a: string) => acc && touched[`${formName}[${a}].name`], true)
      ) {
        temp = `Duplicate lab test results found`;
      }
    }
    return temp;
  })();

  const checkDuplication = (value: any, values: any, i: number) => {
    let duplicateIndex: number | undefined;
    if (
      values[formName]?.find((res: any, index: number) => {
        if (res?.name === value && i !== index) {
          duplicateIndex = index;
          return true;
        }
        return false;
      })
    ) {
      return `duplicate_${duplicateIndex}_${i}`;
    }
    return;
  };

  const enableResult = !!form?.getState()?.values?.[formName]?.length;
  return (
    <>
      <div className='row gx-1dot25 pe-lg-3 pb-3 pb-lg-0'>
        <div className='col-md-6 col-12'>
          <Field
            name='name'
            type='text'
            validate={composeValidators(required, validateEntityName)}
            format={convertToCaptilize}
            parse={convertToCaptilize}
            render={({ input, meta }) => (
              <TextInput
                {...input}
                disabled={isEdit}
                label='Lab Test Name'
                errorLabel='lab test name'
                error={(meta.touched && meta.error) || undefined}
              />
            )}
          />
        </div>
        <div className='col-lg-3 col-md-6 col-12'>
          <Field
            name='is_active'
            type='checkbox'
            render={({ input }) => <Checkbox switchCheckbox={true} label='Status' disabled={!isEdit} {...input} />}
          />
        </div>
        <div className={`col-12 ${enableResult ? '' : 'd-none'}`}>
          <label className={`fs-dot875 ${styles.label}`} htmlFor={formName}>
            Results
          </label>
        </div>
        <div className='col-md-6 col-11'>
          <FieldArray name={formName} initialValue={initialValue}>
            {({ fields }) => {
              fieldsRef.current = fields;
              return (
                Boolean(fields && fields.value.length > 0) && (
                  <ReorderContainer onReorder={onReorder}>
                    {fields.map((name, index) => {
                      if (!idRefs.current[index]) {
                        idRefs.current[index] = Number(`${new Date().getTime()}${index}`);
                      }
                      return (
                        <ReorderItem
                          initOrder={index}
                          itemId={idRefs.current[index].toString()}
                          key={idRefs.current[index].toString()}
                        >
                          <div className='position-relative ps-dot5 py-dot5 pe-2 '>
                            <Field
                              name={`${name}.name`}
                              type='text'
                              validate={composeValidators(required, (value: string, values: any) =>
                                checkDuplication(value, values, index)
                              )}
                              format={convertToCaptilize}
                              parse={convertToCaptilize}
                              render={({ input, meta }) => {
                                return (
                                  <TextInput
                                    {...input}
                                    removeErrorContainer={true}
                                    label=''
                                    tabIndex={orderRef.current?.[idRefs?.current[index]?.toString() || ''] + 1 || 0}
                                    errorLabel='result'
                                    isShowLabel={false}
                                    error={(meta.touched && meta.error) || undefined}
                                  />
                                );
                              }}
                            />
                            <Field name={`${name}.display_order`} initialValue={index + 1} render={() => null} />
                            <div
                              className={`position-absolute lh-0 pointer ${styles.deleteIcon}`}
                              onClick={() => onRemoveFormRow?.(fields, index)}
                            >
                              <CustomTooltip title='Delete'>
                                <img src={BinIcon} alt='delete-icon' />
                              </CustomTooltip>
                            </div>
                          </div>
                        </ReorderItem>
                      );
                    })}
                  </ReorderContainer>
                )
              );
            }}
          </FieldArray>
          <div className={`fs-dot85 danger-text ${error ? '' : 'pt-1dot25'}`}>{error}</div>
        </div>
      </div>
      <div className={`col-sm-4 col-8 lh-1dot25 mb-lg-1 mt-dot5 ${isValid ? '' : 'not-allowed'}`}>
        <span
          className={`theme-text pointer ${isValid ? '' : 'no-pointer-events'}`}
          onClick={() => {
            idRefs.current.push(new Date().getTime());
            fieldsRef.current?.push?.({ name: '', display_order: idRefs.current.length - 1 });
          }}
        >
          <img className={`me-dot5`} src={PlusIcon} alt='plus-icon' />
          Add{enableResult ? ' New ' : ' '}Result
        </span>
      </div>
    </>
  );
}

export default LabTestForm;
