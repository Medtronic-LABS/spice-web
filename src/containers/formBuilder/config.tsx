import * as React from 'react';
import { useState } from 'react';
import { Field, Form } from 'react-final-form';

import Checkbox from '../../components/formFields/Checkbox';
import SelectInput, { IDefaultValueOption, ISelectFormOptions } from '../../components/formFields/SelectInput';
import TextAreaInput from '../../components/formFields/TextAreaInput';
import TextInput from '../../components/formFields/TextInput';
import Questionnaire from '../../components/inputArray/Questionnaire';
import TextInputArray from '../../components/inputArray/TextInputArray';
import { checkifNumberIncDecimal } from '../../utils/validation';
import TagInput from './tagInput';
import Age from './views/age';
import BP from './views/bp';
import CardView from './views/cardView';
import EditText from './views/editText';
import Instruction from './views/instruction';
import MentalHealthView from './views/mentalHealthView';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';
import TextLabel from './views/textLabel';
import TimeView from './views/timeView';
import { CustomizableFieldsKey, IViewType } from './views/view';
import ConditionConfig from './conditionConfig';
import APPCONSTANTS from '../../constants/appConstants';
import Radio from '../../components/formFields/Radio';
import styles from './FormBuilder.module.scss';

export const creatableViews = [
  { label: 'BP Input', value: 'BP' },
  { label: 'Radio Input', value: 'RadioGroup' },
  { label: 'Age Input', value: 'Age' },
  { label: 'Time View', value: 'TimeView' },
  { label: 'Text Input', value: 'EditText' },
  { label: 'Select Input', value: 'Spinner' },
  { label: 'Instructions', value: 'Instruction' }
];

interface IFieldMeta {
  type: string | ((view: IViewType) => string);
  options?: Array<{ key: string | number; label: string }>;
  label: string;
  order: number;
}

export const InputTypes = {
  PHONE_NUMBER: 3,
  NUMBER: 2,
  DECIMAL: 8192,
  DEFAULT: -1
};

export const familyTypes = [
  { label: 'Bio Data', key: 'bio_data' },
  { label: 'Biometrics', key: 'bio_metrics' },
  { label: 'Pressure', key: 'bp_log' },
  { label: 'Glucose', key: 'glucose_log' },
  { label: 'Mental Health', key: 'phq4' }
];

export const orientationOptions: ISelectFormOptions[] = [
  { label: 'Horizantal', key: '0' },
  { label: 'Vertical', key: '1' }
];

export const visibilityOptions = [
  { ...APPCONSTANTS.VALIDITY_OPTIONS.gone },
  { ...APPCONSTANTS.VALIDITY_OPTIONS.visible }
];
const optionTypes = [
  { label: 'Binary', value: 'boolean' },
  { label: 'String', value: 'string' }
];

export const fieldMeta: { [key in CustomizableFieldsKey]: IFieldMeta } = {
  family: { order: 1.0, type: 'family', label: 'Family' },
  fieldName: { order: 1.2, type: 'fieldName', label: 'Field Name' },
  title: { order: 1.3, type: 'title', label: 'Display Name' },
  isSummary: { order: 0, type: 'boolean', label: 'Shown In Summary' },
  action: { order: 1.6, type: 'string', label: 'Action' },
  minValue: { order: 2.1, type: 'mandatoryNumber', label: 'Min Value' },
  maxValue: { order: 2.2, type: 'mandatoryNumber', label: 'Max Value' },
  minLength: { order: 2.3, type: 'mandatoryNumber', label: 'Min Length' },
  maxLength: { order: 2.4, type: 'mandatoryNumber', label: 'Max Length' },
  contentLength: { order: 2.5, type: 'mandatoryNumber', label: 'Field Length' },
  pulseMinValue: { order: 2.6, type: 'mandatoryNumber', label: 'Min Pulse Value' },
  pulseMaxValue: { order: 2.7, type: 'mandatoryNumber', label: 'Max Pulse Value' },
  inputType: {
    order: 1.3,
    type: 'inputType',
    label: 'Input Type',
    options: [
      { key: 3, label: 'Phone number' },
      { key: 2, label: 'Number' },
      { key: 8192, label: 'Decimal values' },
      { key: -1, label: 'Text' }
    ]
  },
  orientation: { order: 4.0, type: 'orientation', label: 'Orientation' },
  optionType: { order: 5.0, type: 'optionType', label: 'Option Type' },
  optionsList: {
    order: 5.1,
    type: (view: IViewType) => (view.viewType === 'MentalHealthView' ? 'mentalHealthOptionsList' : 'keyval'),
    label: 'Options'
  },
  defaultValue: { order: 5.2, type: 'defaultValue', label: 'Default Value' },
  totalCount: {
    order: 2.8,
    type: 'select',
    label: 'Total Count',
    options: [
      { key: 2, label: '2' },
      { key: 3, label: '3' }
    ]
  },
  localDataCache: {
    order: 7.0,
    type: 'string',
    label: 'Location Data Cache'
  },
  dependentID: {
    order: 8.0,
    type: 'string',
    label: 'Dependent ID'
  },
  isNeededDefault: {
    order: 8.1,
    type: 'string',
    label: 'Is Needed Default'
  },
  hint: { order: 10, type: 'string', label: 'Placeholder' },
  errorMessage: { order: 11, type: 'string', label: 'Error Message' },
  visibility: {
    order: 10.0,
    type: 'select',
    label: 'Visibility',
    options: visibilityOptions
  },
  isMandatory: { order: 12.0, type: 'boolean', label: 'Is Mandatory' },
  isEnabled: { order: 13, type: 'boolean', label: 'Is Enabled' },
  disableFutureDate: { order: 13.1, type: 'boolean', label: 'Disable Future Dates' },
  isNeedAction: { order: 13.2, type: 'boolean', label: 'Action Needed' },
  isNew: { order: 0, type: 'boolean', label: 'isNew' },
  instructions: { order: 13.3, type: 'string[]', label: 'Instructions' },
  condition: { order: 14.0, type: 'condition', label: 'Condition' }
};

export const SelectDefaultTypeWrapper = ({
  id = '',
  label = '',
  onChange,
  defaultValue,
  options,
  disabled,
  labelKey = 'label',
  valueKey = 'key'
}: {
  id?: string;
  label?: string;
  onChange: (option: IDefaultValueOption) => void;
  defaultValue?: IDefaultValueOption;
  options: IDefaultValueOption[];
  disabled?: boolean;
  labelKey?: string;
  valueKey?: string;
}) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <SelectInput
      id={id}
      label={label}
      required={false}
      disabled={disabled}
      input={{
        value,
        onChange: (nxtvalue: IDefaultValueOption) => {
          setValue(nxtvalue);
          onChange(nxtvalue);
        }
      }}
      labelKey={labelKey}
      valueKey={valueKey}
      options={options}
    />
  );
};

export const SelectWrapper = ({
  label = '',
  onChange,
  defaultValue,
  options,
  disabled,
  labelKey = 'label',
  valueKey = 'key',
  required = false,
  error = '',
  errorLabel = ''
}: {
  label?: string;
  onChange: (option: ISelectFormOptions) => void;
  defaultValue?: ISelectFormOptions;
  options: ISelectFormOptions[];
  disabled?: boolean;
  labelKey?: string;
  valueKey?: string;
  required?: boolean;
  error?: string;
  errorLabel?: string;
}) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <SelectInput
      label={label}
      required={required}
      disabled={disabled}
      error={error}
      errorLabel={errorLabel}
      input={{
        value,
        onChange: (nxtvalue: ISelectFormOptions) => {
          setValue(nxtvalue);
          onChange(nxtvalue);
        }
      }}
      labelKey={labelKey}
      valueKey={valueKey}
      options={options}
    />
  );
};

/**
 * Renderer for fields
 * @param field
 * @param obj
 * @returns
 */
export const renderField = (
  field: CustomizableFieldsKey,
  obj: any,
  showLabel: boolean = false,
  setErrorCollector: React.Dispatch<React.SetStateAction<{}>>,
  onChange?: (key?: string, val?: any) => void,
  unAddedFields?: Array<{ key: string; label: string; type: string }>,
  allowedFields?: Array<{ key: string; label: string; type: string }>,
  rowRef?: any
) => {
  let type = fieldMeta[field]?.type;
  if (type instanceof Function) {
    type = type(obj);
  }
  const selectOptionWrapper = (isNew = false, fieldName = '') => {
    return (
      <Form
        onSubmit={() => {
          return;
        }}
        render={() => (
          <Field
            name={obj.id}
            type='select'
            render={({ input, meta }) => {
              return (
                <SelectWrapper
                  required={true}
                  label={showLabel ? fieldMeta[field]?.label : undefined}
                  defaultValue={
                    obj.isNew && typeof obj.fieldName === 'object'
                      ? obj.fieldName
                      : ((fieldMeta[field]?.options || []).find(({ key }) => obj[field] === key) as ISelectFormOptions)
                  }
                  error={
                    !meta.dirty && !obj[field]
                      ? `Please select a ${fieldMeta[field]?.label.toLowerCase()}`
                      : '' || (meta.dirty && !obj[field])
                      ? ' '
                      : ''
                  }
                  disabled={!obj.customizableFields?.[field]}
                  onChange={(value: { label: string; key: string }) => {
                    obj[field] = value?.label || value;
                    if (isNew) {
                      const errObj = {};
                      const mandatoryFields = [
                        'fieldName',
                        'minLength',
                        'maxLength',
                        'title',
                        'minValue',
                        'maxValue',
                        'pulseMinvalue',
                        'pulseMaxValue',
                        'optionsList'
                      ];

                      setErrorCollector((prev) => {
                        Object.keys(obj.customizableFields).forEach((val) => {
                          if (obj.customizableFields[val] && mandatoryFields.includes(val)) {
                            (errObj as any)[`${obj.family}.${value.key}.${val}`] = (prev as any)[
                              `${obj.family}.${obj.id}.${val}`
                            ]
                              ? (prev as any)[`${obj.family}.${obj.id}.${val}`]
                              : {
                                  isValid: false,
                                  family: obj.family,
                                  id: value.key,
                                  field: val
                                };
                          }
                        });
                        if (obj.id !== value.key) {
                          Object.keys(prev).forEach((val) => {
                            if (val.includes(`${obj.family}.${obj.id}`)) {
                              delete (prev as any)[val];
                            }
                          });
                        }
                        return {
                          ...errObj,
                          [`${obj.family}.${value.key}.${field}`]: {
                            isValid: !!obj[field],
                            family: obj.family,
                            id: value.key,
                            field
                          },
                          ...prev
                        };
                      });
                    }
                    onChange?.(obj.id, value);
                  }}
                  options={unAddedFields as ISelectFormOptions[]}
                />
              );
            }}
          />
        )}
      />
    );
  };

  const inputTypesSwitch = (fieldValue: number, isClicked = false) => {
    if (obj.isNew) {
      switch (fieldValue) {
        case InputTypes.NUMBER:
        case InputTypes.DECIMAL:
          if (isClicked) {
            obj.maxValue = null;
            obj.minValue = null;
            setErrorCollector((prev) => ({
              ...prev,
              [`${obj.family}.${obj.id}.minLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'minLength'
              },
              [`${obj.family}.${obj.id}.maxLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'maxLength'
              },
              [`${obj.family}.${obj.id}.minValue`]: {
                isValid: false,
                family: obj.family,
                id: obj.id,
                field: 'minValue'
              },
              [`${obj.family}.${obj.id}.maxValue`]: {
                isValid: false,
                family: obj.family,
                id: obj.id,
                field: 'maxValue'
              },
              [`${obj.family}.${obj.id}.contentLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'contentLength'
              }
            }));
          }
          obj.maxLength = undefined;
          obj.minLength = undefined;
          obj.contentLength = undefined;
          obj.visibility = APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
          obj.isEnabled = true;
          obj.customizableFields.minValue = true;
          obj.customizableFields.maxValue = true;
          obj.customizableFields.maxLength = false;
          obj.customizableFields.minLength = false;
          obj.customizableFields.contentLength = false;
          break;
        case InputTypes.PHONE_NUMBER:
          obj.minValue = undefined;
          obj.maxValue = undefined;
          obj.maxLength = undefined;
          obj.minLength = undefined;
          obj.visibility = APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
          obj.isEnabled = true;
          obj.customizableFields.maxLength = false;
          obj.customizableFields.minLength = false;
          obj.customizableFields.contentLength = true;
          obj.customizableFields.minValue = false;
          obj.customizableFields.maxValue = false;
          if (isClicked) {
            setErrorCollector((prev) => ({
              ...prev,
              [`${obj.family}.${obj.id}.minLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'minLength'
              },
              [`${obj.family}.${obj.id}.maxLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'maxLength'
              },
              [`${obj.family}.${obj.id}.minValue`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'minValue'
              },
              [`${obj.family}.${obj.id}.maxValue`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'maxValue'
              },
              [`${obj.family}.${obj.id}.contentLength`]: {
                isValid: false,
                family: obj.family,
                id: obj.id,
                field: 'contentLength'
              }
            }));
          }
          break;
        case InputTypes.DEFAULT:
        default:
          if (isClicked) {
            setErrorCollector((prev) => ({
              ...prev,
              [`${obj.family}.${obj.id}.minLength`]: {
                isValid: false,
                family: obj.family,
                id: obj.id,
                field: 'minLength'
              },
              [`${obj.family}.${obj.id}.maxLength`]: {
                isValid: false,
                family: obj.family,
                id: obj.id,
                field: 'maxLength'
              },
              [`${obj.family}.${obj.id}.minValue`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'minValue'
              },
              [`${obj.family}.${obj.id}.maxValue`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'maxValue'
              },
              [`${obj.family}.${obj.id}.contentLength`]: {
                isValid: true,
                family: obj.family,
                id: obj.id,
                field: 'contentLength'
              }
            }));
          }
          obj.minValue = undefined;
          obj.maxValue = undefined;
          obj.contentLength = undefined;
          obj.visibility = APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
          obj.isEnabled = true;
          obj.customizableFields.minValue = false;
          obj.customizableFields.maxValue = false;
          obj.customizableFields.contentLength = false;
          obj.customizableFields.minLength = true;
          obj.customizableFields.maxLength = true;
      }
    }
    return '';
  };
  switch (type) {
    case 'json':
      return (
        <TextAreaInput
          label={fieldMeta[field]?.label || (field as string)}
          disabled={!obj.customizableFields?.[field]}
          defaultValue={(() => {
            try {
              return JSON.stringify(obj[field]);
            } catch (e) {
              return '';
            }
          })()}
          readOnly={!obj.customizableFields?.[field]}
          isShowLabel={showLabel}
          required={false}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
            try {
              obj[field] = JSON.parse(e.target.value);
              onChange?.();
            } catch (error) {
              // on json is not valid
            }
          }}
        />
      );
    case 'string[]': {
      const fieldVal = obj[field]?.length ? obj[field] : [''];
      return (
        <TextInputArray
          label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
          disabled={!obj.customizableFields?.[field]}
          defaultValue={fieldVal as unknown as string[]}
          required={false}
          onChange={(value: string[]) => {
            obj[field] = value;
            onChange?.();
          }}
        />
      );
    }
    case 'optionType':
      return (
        <Form
          onSubmit={() => {
            return;
          }}
          render={() => (
            <Field
              name={`radio${obj.id}`}
              type='radio'
              render={(props) => {
                const [stringOptions, setStringOptions] = useState([]);
                const [booleanOptions, setBooleanOptions] = useState([]);
                return (
                  <Radio
                    key={obj.id}
                    {...props}
                    fieldLabel='Option Types'
                    errorLabel='option types'
                    options={optionTypes}
                    value={obj[field] || ''}
                    onChange={(value) => {
                      obj[field] = value;
                      const positiveOption = obj.optionsList.find(
                        (option: any) => typeof option?.id === 'boolean' && !!option?.id
                      );
                      const negativeOption = obj.optionsList.find(
                        (option: any) => typeof option?.id === 'boolean' && !option?.id
                      );
                      const isStringOptions = obj.optionsList.every(
                        (option: any) => !!option?.id && typeof option.id === 'string'
                      );
                      if (value === 'boolean') {
                        if (isStringOptions) {
                          setStringOptions(obj.optionsList);
                        }
                        obj.optionsList = booleanOptions;
                      } else {
                        if (positiveOption && negativeOption) {
                          setBooleanOptions(obj.optionsList);
                        }
                        obj.optionsList = stringOptions;
                      }
                      obj.condition.forEach((_: any, index: number) => {
                        obj.condition[index].eq = '';
                        setErrorCollector((prev) => ({
                          ...prev,
                          [`${obj.family}.${obj.id}.condition[${index}]`]: {
                            isValid: false,
                            family: obj.family,
                            id: obj.id,
                            field: 'condition',
                            subField: `condition[${index}]`
                          }
                        }));
                      });
                      onChange?.();
                      setErrorCollector((prev) => ({
                        ...prev,
                        [`${obj.family}.${obj.id}.optionsList`]: {
                          isValid:
                            obj.optionsList.length &&
                            (value === 'boolean'
                              ? obj.optionsList.length === 2 && !!obj.optionsList.every((option: any) => !!option?.name)
                              : true),
                          family: obj.family,
                          id: obj.id,
                          field
                        }
                      }));
                    }}
                  />
                );
              }}
            />
          )}
        />
      );
    case 'keyval':
      return (
        <Form
          onSubmit={() => {
            return;
          }}
          render={() =>
            obj.viewType === 'RadioGroup' && obj.optionType === 'boolean' ? (
              <Field
                name={obj.id}
                type='text'
                render={({ input, meta }) => (
                  <div className='d-flex flex-row boolean-options'>
                    <div className={styles.trueLabel}>
                      <TextInput
                        {...input}
                        label={'Positive Label'}
                        isShowLabel={showLabel}
                        required={false}
                        value={
                          obj[field].find((option: any) => typeof option.id === 'boolean' && !!option.id)?.name || ''
                        }
                        error={!(obj[field].length && obj[field][0]?.name) ? 'Please add the positive value' : ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          obj[field as keyof typeof obj][0] = { name: e.target.value.trimStart(), id: true } as any;
                          setErrorCollector((prev) => ({
                            ...prev,
                            [`${obj.family}.${obj.id}.${field}`]: {
                              isValid: obj[field].length && !!obj[field][0]?.name && !!obj[field][1]?.name,
                              family: obj.family,
                              id: obj.id,
                              field
                            }
                          }));
                          onChange?.();
                        }}
                      />
                    </div>
                    <div className='falseLabel'>
                      <TextInput
                        {...input}
                        label={'Negative Label'}
                        isShowLabel={showLabel}
                        required={false}
                        value={
                          obj[field].find((option: any) => typeof option.id === 'boolean' && !option.id)?.name || ''
                        }
                        error={!obj[field].length || !obj[field][1]?.name ? 'Please add the negative value' : ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          obj[field as keyof typeof obj][1] = { name: e.target.value.trimStart(), id: false } as any;
                          setErrorCollector((prev) => ({
                            ...prev,
                            [`${obj.family}.${obj.id}.${field}`]: {
                              isValid: obj[field].length && !!obj[field][0]?.name && !!obj[field][1]?.name,
                              family: obj.family,
                              id: obj.id,
                              field
                            }
                          }));
                          onChange?.();
                        }}
                      />
                    </div>
                  </div>
                )}
              />
            ) : (
              <Field
                name={obj.id}
                type='text'
                render={({ input, meta }) => (
                  <TagInput
                    {...input}
                    defaultValue={obj[field]?.map((value: { name: string }) => value.name) || []}
                    onChange={(value: string[]) => {
                      obj[field] = value.map((option: string) => ({
                        name: option,
                        id: option
                      }));
                      if (!!obj.defaultValue && !value.includes(obj.defaultValue)) {
                        obj.defaultValue = null;
                        const mainDiv = document.getElementById(`${obj.id}`);
                        if (mainDiv) {
                          const innerDivArray = mainDiv.getElementsByTagName('div');
                          innerDivArray[2].innerText = '';
                        }
                      }
                      const removedIndexes =
                        (obj?.condition &&
                          obj.condition
                            .map((conditionObj: any, index: number) => {
                              return conditionObj?.eq && !value.includes(conditionObj?.eq) ? index : undefined;
                            })
                            .filter((el: any) => el !== undefined)) ||
                        [];

                      if (!!removedIndexes.length) {
                        removedIndexes.forEach((ind: number) => {
                          const eqDiv = document.getElementById(`${obj.id}.condition[${ind}].eq`);
                          if (eqDiv) {
                            const divArray = eqDiv.getElementsByTagName('div');
                            divArray[2].innerText = '';
                          }
                          obj.condition[ind].eq = '';
                          setErrorCollector((prev) => ({
                            ...prev,
                            [`${obj.family}.${obj.id}.condition[${ind}]`]: {
                              isValid: false,
                              family: obj.family,
                              id: obj.id,
                              field: 'condition',
                              subField: `condition[${ind}]`
                            }
                          }));
                        });
                      }
                      onChange?.();
                      setErrorCollector((prev) => ({
                        ...prev,
                        [`${obj.family}.${obj.id}.${field}`]: {
                          isValid: !!obj[field].length,
                          family: obj.family,
                          id: obj.id,
                          field
                        }
                      }));
                    }}
                    label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
                    disabled={!obj.customizableFields?.[field]}
                    error={
                      !meta.touched && !obj[field].length
                        ? ' '
                        : '' || (meta.touched && !obj[field].length)
                        ? 'Please add the ' + fieldMeta[field]?.label.toLowerCase() || (field as string)
                        : ''
                    }
                    classChange={'optionsList'}
                  />
                )}
              />
            )
          }
        />
      );
    case 'boolean':
      return (
        <>
          <div className='mt-2' />
          <Checkbox
            label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
            disabled={!obj.customizableFields?.[field]}
            value={obj[field]}
            required={false}
            defaultChecked={obj[field]}
            readOnly={!obj.customizableFields?.[field]}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              obj[field] = e.target.checked;
              onChange?.();
            }}
          />
        </>
      );
    case 'mentalHealthOptionsList':
      return (
        <Questionnaire
          label={showLabel ? 'Questionnaire' : undefined}
          disabled={!obj.customizableFields?.[field]}
          defaultValue={obj[field]}
          required={false}
          onChange={(value: any) => {
            obj[field] = value;
            onChange?.();
          }}
        />
      );
    case 'family':
      return (
        <SelectWrapper
          label={showLabel ? fieldMeta[field]?.label : undefined}
          defaultValue={familyTypes.find(({ key }) => obj[field] === key)}
          disabled={!obj.customizableFields?.[field]}
          onChange={(value: { label: string; key: string }) => {
            obj[field] = value?.key || value;
            onChange?.();
          }}
          options={familyTypes}
        />
      );
    case 'select':
      return (
        <SelectWrapper
          label={showLabel ? fieldMeta[field]?.label : undefined}
          defaultValue={(fieldMeta[field]?.options || []).find(({ key }) => obj[field] === key) as ISelectFormOptions}
          disabled={!obj.customizableFields?.[field]}
          onChange={(value: { label: string; key: string }) => {
            obj[field] = value?.key || value;
            onChange?.();
          }}
          options={(fieldMeta[field]?.options || []) as ISelectFormOptions[]}
        />
      );
    case 'condition':
      return (
        <ConditionConfig
          field={field}
          obj={obj}
          setErrorCollector={setErrorCollector}
          onChange={onChange ? onChange : () => null}
          allowedFields={allowedFields || []}
          rowRef={rowRef}
        />
      );
    case 'inputType':
      return (
        <>
          <SelectWrapper
            label={showLabel ? fieldMeta[field]?.label : undefined}
            defaultValue={
              ((fieldMeta[field]?.options || []).find(
                ({ key }) => Number(obj[field]) === Number(key)
              ) as ISelectFormOptions) || {
                key: -1,
                label: 'Text'
              }
            }
            required={true}
            disabled={!obj.customizableFields?.[field]}
            onChange={(value: { label: string; key: string }) => {
              obj[field] = value?.key || value;
              onChange?.(field, obj[field]);
              inputTypesSwitch(obj[field], true);
            }}
            options={(fieldMeta[field]?.options || []) as ISelectFormOptions[]}
          />
          {inputTypesSwitch(obj[field])}
        </>
      );
    case 'orientation':
      return (
        <SelectWrapper
          label={showLabel ? fieldMeta[field]?.label : undefined}
          defaultValue={orientationOptions.find(({ key }) => obj[field] === Number(key))}
          onChange={({ key: value }: { label: string; key: string }) => {
            obj[field] = Number(value);
            onChange?.();
          }}
          options={orientationOptions}
        />
      );
    case 'defaultValue':
      return (
        <SelectDefaultTypeWrapper
          id={obj.id}
          label={showLabel ? fieldMeta[field]?.label : undefined}
          labelKey='name'
          valueKey='id'
          defaultValue={obj?.optionsList?.find((options: IDefaultValueOption) => obj[field] === options?.id)}
          onChange={(options: { name: string; id: string }) => {
            obj[field] = options.id;
            onChange?.(field, obj[field]);
          }}
          options={obj?.optionsList}
        />
      );

    case 'number':
      return (
        <TextInput
          label={fieldMeta[field]?.label || (field as string)}
          disabled={!obj.customizableFields?.[field]}
          isShowLabel={showLabel}
          required={false}
          error={typeof obj[field] === 'number' ? '' : `Please enter a valid ${fieldMeta[field]?.label.toLowerCase()} `}
          defaultValue={obj[field]}
          readOnly={!obj.customizableFields?.[field]}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            obj[field as keyof typeof obj] = (e.target.value ? Number(e.target.value) : null) as any;
            setErrorCollector((prev) => ({
              ...prev,
              [`${obj.family}.${obj.id}.${field}`]: {
                isValid: typeof obj[field] === 'number',
                family: obj.family,
                id: obj.id,
                field
              }
            }));
            onChange?.();
          }}
        />
      );
    case 'mandatoryNumber':
      return (
        <Form
          onSubmit={() => {
            return;
          }}
          render={() => (
            <Field
              name={obj.id}
              type='text'
              render={({ input, meta }) => (
                <TextInput
                  {...input}
                  label={fieldMeta[field]?.label || (field as string)}
                  disabled={!obj.customizableFields?.[field]}
                  isShowLabel={showLabel}
                  error={
                    meta.touched && !obj[field] && typeof obj[field] !== 'number'
                      ? `Please enter a valid ${fieldMeta[field]?.label.toLowerCase()}`
                      : '' || (!meta.touched && !obj[field] ? ' ' : '')
                  }
                  required={true}
                  value={obj[field] || ''}
                  readOnly={!obj.customizableFields?.[field]}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    if (obj.inputType === InputTypes.DECIMAL) {
                      obj[field as keyof typeof obj] = checkifNumberIncDecimal(e.target.value)
                        ? e.target.value
                        : (null as any);
                    } else {
                      obj[field as keyof typeof obj] = (
                        !!Number(e.target.value) ? Number(e.target.value) : null
                      ) as any;
                    }

                    setErrorCollector((prev) => ({
                      ...prev,
                      [`${obj.family}.${obj.id}.${field}`]: {
                        isValid: !!obj[field] && !isNaN(Number(obj[field])) && typeof Number(obj[field]) === 'number',
                        family: obj.family,
                        id: obj.id,
                        field
                      }
                    }));
                    onChange?.();
                  }}
                />
              )}
            />
          )}
        />
      );
    case 'string': {
      return (
        <TextInput
          label={fieldMeta[field]?.label || (field as string)}
          disabled={!obj.customizableFields?.[field]}
          isShowLabel={showLabel}
          required={false}
          defaultValue={obj[field]}
          readOnly={!obj.customizableFields?.[field]}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            obj[field as keyof typeof obj] = e.target.value.trimStart() as any;
            onChange?.();
          }}
        />
      );
    }
    case 'fieldName':
      if (!obj.isNew) {
        return (
          <TextInput
            label={fieldMeta[field]?.label || (field as string)}
            disabled={!obj.customizableFields?.[field]}
            isShowLabel={showLabel}
            required={true}
            defaultValue={obj[field]}
            readOnly={!obj.customizableFields?.[field]}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              obj[field as keyof typeof obj] = e.target.value as any;
              onChange?.();
            }}
          />
        );
      } else {
        return selectOptionWrapper(obj.isNew, obj[field]);
      }
    case 'title':
      return (
        <Form
          onSubmit={() => {
            return;
          }}
          render={() => (
            <Field
              name='name'
              type='text'
              render={({ input, meta }) => (
                <TextInput
                  {...input}
                  label={fieldMeta[field]?.label || (field as string)}
                  disabled={!obj.customizableFields?.[field]}
                  error={
                    meta.touched && !obj[field]
                      ? 'Please enter the ' + fieldMeta[field]?.label.toLowerCase() || (field as string)
                      : '' || (!meta.touched && !obj[field])
                      ? ' '
                      : ''
                  }
                  isShowLabel={showLabel}
                  required={true}
                  value={obj[field] || ''}
                  readOnly={!obj.customizableFields?.[field]}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    obj[field as keyof typeof obj] = e.target.value.trimStart() as any;
                    setErrorCollector((prev) => ({
                      ...prev,
                      [`${obj.family}.${obj.id}.${field}`]: {
                        isValid: !!obj[field],
                        family: obj.family,
                        id: obj.id,
                        field
                      }
                    }));
                    onChange?.();
                  }}
                />
              )}
            />
          )}
        />
      );
    default:
      if (fieldMeta[field]?.label === 'Field name' && obj.isNew) {
        return selectOptionWrapper();
      }
      return (
        <TextInput
          label={fieldMeta[field]?.label || (field as string)}
          disabled={!obj.customizableFields?.[field]}
          isShowLabel={showLabel}
          required={false}
          defaultValue={obj[field]}
          readOnly={!obj.customizableFields?.[field]}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            obj[field as keyof typeof obj] = e.target.value as any;
            onChange?.();
          }}
        />
      );
  }
};

export const getEmptyField = (family: string) => {
  switch (family) {
    case 'CardView':
      return CardView.getEmptyData();
    case 'MentalHealthView':
      return MentalHealthView.getEmptyData();
    case 'TextLabel':
      return TextLabel.getEmptyData();
    case 'BP':
      return BP.getEmptyData();
    case 'RadioGroup':
      return RadioGroup.getEmptyData();
    case 'Age':
      return Age.getEmptyData();
    case 'TimeView':
      return TimeView.getEmptyData();
    case 'Spinner':
      return Spinner.getEmptyData();
    case 'Instruction':
      return Instruction.getEmptyData();
    case 'EditText':
    default:
      return EditText.getEmptyData();
  }
};
