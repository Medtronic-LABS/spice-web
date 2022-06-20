import * as React from 'react';
import { Field, Form } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import CustomTooltip from '../../components/tooltip';
import styles from './FormBuilder.module.scss';
import PlusIcon from '../../assets/images/plus_blue.svg';
import BinIcon from '../../assets/images/bin.svg';
import arrayMutators from 'final-form-arrays';
import { ICondition } from './views/baseClass';
import { CustomizableFieldsKey } from './views/view';
import TextInput from '../../components/formFields/TextInput';
import SelectInput, { ISelectFormOptions } from '../../components/formFields/SelectInput';
import APPCONSTANTS from '../../constants/appConstants';

const visibilityOptions = [
  { label: APPCONSTANTS.VALIDITY_OPTIONS.gone.label, value: APPCONSTANTS.VALIDITY_OPTIONS.gone.key },
  { label: APPCONSTANTS.VALIDITY_OPTIONS.visible.label, value: APPCONSTANTS.VALIDITY_OPTIONS.visible.key }
];
const operatorOptions = [
  { label: 'Equal To', value: 'eq' },
  { label: 'Length Greater Than', value: 'lengthGreaterThan' }
];
const enabledOptions = [
  { label: 'True', value: 'true' },
  { label: 'False', value: 'false' }
];

const ConditionConfig = ({
  field,
  obj,
  setErrorCollector,
  onChange,
  allowedFields,
  rowRef
}: {
  field: CustomizableFieldsKey;
  obj: any;
  setErrorCollector: React.Dispatch<React.SetStateAction<{}>>;
  onChange: (key?: string, val?: any) => void;
  allowedFields: Array<{ key: string; label: string; type: string }>;
  rowRef: any;
}) => {
  return (
    <>
      <div className='d-flex align-items-center mt-1 mb-0dot5'>
        <span>Conditions</span>
        {!(obj[field] || []).length && (
          <div
            className={`theme-text ms-1 lh-1dot25 m-0dot5 ${!!obj.fieldName ? 'pointer' : 'not-allowed'}`}
            onClick={() => {
              if (!!obj.fieldName) {
                obj[field] = [null];
                onChange?.();
              }
            }}
          >
            <CustomTooltip title={`${!!obj.fieldName ? 'Add' : 'Please select a field name'}`}>
              <img
                className={`me-0dot5 ${!!obj.fieldName ? '' : 'no-pointer-events'}`}
                src={PlusIcon}
                alt='plus-icon'
              />
            </CustomTooltip>
          </div>
        )}
      </div>
      {obj[field].length ? (
        <div className={`${styles.conditionsContainer}`}>
          <Form
            onSubmit={() => {
              return;
            }}
            mutators={{
              ...arrayMutators
            }}
            render={({ form }) => {
              return (
                <FieldArray name={'condition'} initialValue={obj[field] || []}>
                  {({ fields }) =>
                    fields.map((name, index) => {
                      const getInitialValue = (isEditText = false) =>
                        isEditText
                          ? {
                              lengthGreaterThan: '',
                              targetId: '',
                              enabled: ''
                            }
                          : {
                              eq: '',
                              targetId: '',
                              visibility: ''
                            };
                      const isLastChild = (fields?.length || 0) === index + 1;
                      const plusEnabled = () =>
                        (!!obj[field][index]?.eq ||
                          (obj[field][index]?.lengthGreaterThan >= 0 &&
                            obj[field][index].lengthGreaterThan !== (null || undefined || ''))) &&
                        !!obj[field][index]?.targetId &&
                        (!!obj[field][index]?.visibility || !!obj[field][index]?.enabled);
                      const checkisValid = () => !!(!obj[field][index] || (!!obj[field][index] && plusEnabled()));
                      const setError = () =>
                        setErrorCollector((prev) => ({
                          ...prev,
                          [`${obj.family}.${obj.id}.${name}`]: {
                            isValid: checkisValid(),
                            family: obj.family,
                            id: obj.id,
                            field,
                            subField: name
                          }
                        }));
                      const changeEventFn = (fieldName: string, value: string) => {
                        if (!obj[field][index]) {
                          obj[field][index] = getInitialValue(obj.viewType === 'EditText') as ICondition;
                        }
                        obj[field][index][fieldName] = value;
                        onChange?.();
                        setError();
                      };

                      return (
                        <span key={`form_${name}`}>
                          <div
                            className='position-relative w-100 d-flex px-1'
                            key={`${obj.family}_${obj.id}_${name}`}
                            ref={(ref) => {
                              rowRef.current[`${obj.family}_${obj.id}_${name}`] = ref;
                            }}
                          >
                            <div className='row d-flex w-100 gx-1dot25 pe-lg-1'>
                              {obj.viewType === 'EditText' && (
                                <div className='col-4'>
                                  <Field
                                    name={`${name}.lengthGreaterThan`}
                                    type='input'
                                    render={({ input }) => (
                                      <TextInput
                                        {...(input as any)}
                                        label='Length Greater Than'
                                        options={operatorOptions}
                                        value={
                                          obj[field][index]?.hasOwnProperty('lengthGreaterThan')
                                            ? obj[field][index]?.lengthGreaterThan
                                            : ''
                                        }
                                        error={
                                          !(checkisValid() || obj[field][index]?.lengthGreaterThan)
                                            ? `Please enter a valid number`
                                            : ''
                                        }
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                          changeEventFn(
                                            'lengthGreaterThan',
                                            (!!Number(e.target.value) || e.target.value === '0'
                                              ? Number(e.target.value)
                                              : '') as any
                                          )
                                        }
                                      />
                                    )}
                                  />
                                </div>
                              )}
                              {(obj.viewType === 'RadioGroup' || obj.viewType === 'Spinner') && (
                                <div className='col-4'>
                                  <Field
                                    name={`${name}.eq`}
                                    type='select'
                                    render={({ input }) => {
                                      return (
                                        <SelectInput
                                          id={`${obj.id}.${name}.eq`}
                                          {...(input as any)}
                                          label={'Equal To'}
                                          labelKey='name'
                                          valueKey='id'
                                          value={
                                            obj.optionsList.find(
                                              (value: any) => value.name === obj[field][index]?.eq
                                            ) || null
                                          }
                                          options={obj.optionsList}
                                          error={
                                            !(checkisValid() || obj[field][index]?.eq)
                                              ? `Please select the equal to value`
                                              : ''
                                          }
                                          onChange={(value) => changeEventFn('eq', value.name)}
                                        />
                                      );
                                    }}
                                  />
                                </div>
                              )}
                              <div className='col-4'>
                                <Field
                                  name={`${name}.targetId`}
                                  type='select'
                                  render={({ input }) => (
                                    <SelectInput
                                      {...(input as any)}
                                      label='Target Id'
                                      labelKey='label'
                                      valueKey='key'
                                      value={
                                        allowedFields &&
                                        allowedFields.find((value) => value.key === obj[field][index]?.targetId)
                                      }
                                      options={allowedFields as ISelectFormOptions[]}
                                      error={
                                        !(checkisValid() || obj[field][index]?.targetId)
                                          ? `Please select the target id`
                                          : ''
                                      }
                                      onChange={(value) => changeEventFn('targetId', value.key)}
                                    />
                                  )}
                                />
                              </div>
                              {(obj.viewType === 'RadioGroup' || obj.viewType === 'Spinner') && (
                                <div className='col-4'>
                                  <Field
                                    name={`${name}.visibility`}
                                    type='select'
                                    render={({ input }) => (
                                      <SelectInput
                                        {...(input as any)}
                                        label='Visibility'
                                        value={visibilityOptions.find(
                                          ({ value }) => value === obj[field][index]?.visibility
                                        )}
                                        options={visibilityOptions}
                                        error={
                                          !(checkisValid() || obj[field][index]?.visibility)
                                            ? `Please select the visibility`
                                            : ''
                                        }
                                        onChange={({ value }) => changeEventFn('visibility', value)}
                                      />
                                    )}
                                  />
                                </div>
                              )}
                              {obj.viewType === 'EditText' && (
                                <div className='col-4'>
                                  <Field
                                    name={`${name}.enabled`}
                                    type='select'
                                    render={({ input }) => (
                                      <SelectInput
                                        {...(input as any)}
                                        label={'Enabled'}
                                        value={enabledOptions.find(
                                          ({ value }) => `${obj[field][index]?.enabled}` === value
                                        )}
                                        options={enabledOptions}
                                        error={
                                          !(checkisValid() || obj[field][index]?.enabled)
                                            ? `Please select the enabled option`
                                            : ''
                                        }
                                        onChange={({ value }) => changeEventFn('enabled', value)}
                                      />
                                    )}
                                  />
                                </div>
                              )}
                            </div>
                            <div className={`d-flex align-items-center ${styles.actionIcons}`}>
                              <div
                                className='danger-text lh-1dot25 pointer m-0dot5'
                                onClick={() => {
                                  setErrorCollector((prev) => {
                                    const collector = { ...prev } as any;
                                    delete collector[`${obj.family}.${obj.id}.${name}`];
                                    return collector;
                                  });
                                  fields.remove(index);
                                  obj[field].splice(index, 1);
                                  onChange?.();
                                }}
                              >
                                <CustomTooltip title='Delete'>
                                  <img className='me-0dot5' src={BinIcon} alt='delete-icon' />
                                </CustomTooltip>
                              </div>
                              {isLastChild && plusEnabled() && (
                                <div
                                  className='theme-text lh-1dot25 m-0dot5'
                                  onClick={() => {
                                    fields.push({ ...({} as ICondition) });
                                  }}
                                >
                                  <CustomTooltip title='Add'>
                                    <img className={`me-0dot5`} src={PlusIcon} alt='plus-icon' />
                                  </CustomTooltip>
                                </div>
                              )}
                            </div>
                          </div>
                        </span>
                      );
                    })
                  }
                </FieldArray>
              );
            }}
          />
        </div>
      ) : null}
    </>
  );
};

export default ConditionConfig;
