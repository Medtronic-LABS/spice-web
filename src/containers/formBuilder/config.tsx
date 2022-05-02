import { useState } from 'react';

import Checkbox from '../../components/formFields/Checkbox';
import SelectInput, { IDefaultValueOption, ISelectFormOptions } from '../../components/formFields/SelectInput';
import TextAreaInput from '../../components/formFields/TextAreaInput';
import TextInput from '../../components/formFields/TextInput';
import Questionnaire from '../../components/inputArray/Questionnaire';
import TextInputArray from '../../components/inputArray/TextInputArray';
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

export const fieldMeta: { [key in CustomizableFieldsKey]: IFieldMeta } = {
  family: { order: 1.0, type: 'family', label: 'Family' },
  fieldName: { order: 1.2, type: 'fieldName', label: 'Field Name' },
  title: { order: 1.3, type: 'string', label: 'Display Name' },
  isSummary: { order: 0, type: 'boolean', label: 'Shown In Summary' },
  action: { order: 1.6, type: 'string', label: 'Action' },
  minValue: { order: 2.1, type: 'number', label: 'Min Value' },
  maxValue: { order: 2.2, type: 'number', label: 'Max Value' },
  minLength: { order: 2.3, type: 'number', label: 'Min Length' },
  maxLength: { order: 2.4, type: 'number', label: 'Max Length' },
  contentLength: { order: 2.5, type: 'number', label: 'Field Length' },
  pulseMinValue: { order: 2.6, type: 'number', label: 'Min Pulse Value' },
  pulseMaxValue: { order: 2.7, type: 'number', label: 'Max Pulse Value' },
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
  optionsList: {
    order: 5.0,
    type: (view: IViewType) => (view.viewType === 'MentalHealthView' ? 'mentalHealthOptionsList' : 'keyval'),
    label: 'Options'
  },
  defaultValue: { order: 5.1, type: 'defaultValue', label: 'Default Value' },
  condition: { order: 6.0, type: 'json', label: 'Condition' },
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
  instructions: { order: 11.1, type: 'string[]', label: 'Instructions' },
  visibility: { order: 10.0, type: 'string', label: 'Visibility' },
  isMandatory: { order: 12.0, type: 'boolean', label: 'Is Mandatory' },
  isEnabled: { order: 13, type: 'boolean', label: 'Is Enabled' },
  disableFutureDate: { order: 13.1, type: 'boolean', label: 'Disable Future Dates' },
  isNeedAction: { order: 13.2, type: 'boolean', label: 'Action Needed' }
};

export const SelectDefaultTypeWrapper = ({
  label = '',
  onChange,
  defaultValue,
  options,
  disabled,
  labelKey = 'label',
  valueKey = 'key'
}: {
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
  valueKey = 'key'
}: {
  label?: string;
  onChange: (option: ISelectFormOptions) => void;
  defaultValue?: ISelectFormOptions;
  options: ISelectFormOptions[];
  disabled?: boolean;
  labelKey?: string;
  valueKey?: string;
}) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <SelectInput
      label={label}
      required={false}
      disabled={disabled}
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
  onChange?: (key: string, val: any) => void,
  unAddedFields?: Array<{ key: string; label: string; type: string }>
) => {
  let type = fieldMeta[field]?.type;
  if (type instanceof Function) {
    type = type(obj);
  }
  const selectOptionWrapper = () => {
    return (
      <SelectWrapper
        label={showLabel ? fieldMeta[field]?.label : undefined}
        defaultValue={
          obj.isNew && typeof obj.fieldName === 'object'
            ? obj.fieldName
            : ((fieldMeta[field]?.options || []).find(({ key }) => obj[field] === key) as ISelectFormOptions)
        }
        disabled={!obj.customizableFields?.[field]}
        onChange={(value: { label: string; key: string }) => {
          obj[field] = value?.label || value;
          onChange?.(obj.id, value);
        }}
        options={unAddedFields as ISelectFormOptions[]}
      />
    );
  };

  const inputTypesSwitch = (fieldValue: number) => {
    if (obj.isNew) {
      switch (fieldValue) {
        case InputTypes.NUMBER:
        case InputTypes.DECIMAL:
          obj.customizableFields.minValue = true;
          obj.customizableFields.maxValue = true;
          obj.customizableFields.maxLength = false;
          obj.customizableFields.minLength = false;
          obj.customizableFields.contentLength = false;
          break;
        case InputTypes.PHONE_NUMBER:
          obj.customizableFields.maxLength = false;
          obj.customizableFields.minLength = false;
          obj.customizableFields.contentLength = true;
          obj.customizableFields.minValue = false;
          obj.customizableFields.maxValue = false;
          break;
        case InputTypes.DEFAULT:
        default:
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
              console.error(e);
              return '';
            }
          })()}
          readOnly={!obj.customizableFields?.[field]}
          isShowLabel={showLabel}
          required={false}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
            try {
              obj[field] = JSON.parse(e.target.value);
              onChange?.(field, obj[field]);
            } catch (error) {
              // on json is not valid
            }
          }}
        />
      );
    case 'string[]': {
      return (
        <TextInputArray
          label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
          disabled={!obj.customizableFields?.[field]}
          defaultValue={obj[field] as unknown as string[]}
          required={false}
          onChange={(value: string[]) => {
            obj[field] = value;
            onChange?.(field, obj[field]);
          }}
        />
      );
    }
    case 'keyval':
      return (
        <TagInput
          defaultValue={obj[field]?.map((value: { name: string }) => value.name) || []}
          onChange={(value: string[]) => {
            obj[field] = value.map((option: string) => ({
              name: option,
              id: option
            }));
            onChange?.(field, obj[field]);
          }}
          label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
          disabled={!obj.customizableFields?.[field]}
        />
      );
    case 'boolean':
      return (
        <Checkbox
          label={showLabel ? fieldMeta[field]?.label || (field as string) : undefined}
          disabled={!obj.customizableFields?.[field]}
          value={obj[field]}
          required={false}
          defaultChecked={obj[field]}
          readOnly={!obj.customizableFields?.[field]}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            obj[field] = e.target.checked;
            onChange?.(field, obj[field]);
          }}
        />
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
            onChange?.(field, obj[field]);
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
            onChange?.(field, obj[field]);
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
            onChange?.(field, obj[field]);
          }}
          options={(fieldMeta[field]?.options || []) as ISelectFormOptions[]}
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
            disabled={!obj.customizableFields?.[field]}
            onChange={(value: { label: string; key: string }) => {
              obj[field] = value?.key || value;
              inputTypesSwitch(obj[field]);
              onChange?.(field, obj[field]);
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
            onChange?.(field, obj[field]);
          }}
          options={orientationOptions}
        />
      );
    case 'defaultValue':
      return (
        <SelectDefaultTypeWrapper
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
          defaultValue={obj[field]}
          readOnly={!obj.customizableFields?.[field]}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            obj[field as keyof typeof obj] = (e.target.value ? Number(e.target.value) : null) as any;
            onChange?.(field, obj[field]);
          }}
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
            obj[field as keyof typeof obj] = e.target.value as any;
            onChange?.(field, obj[field]);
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
            required={false}
            defaultValue={obj[field]}
            readOnly={!obj.customizableFields?.[field]}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              obj[field as keyof typeof obj] = e.target.value as any;
              onChange?.(field, obj[field]);
            }}
          />
        );
      } else {
        return selectOptionWrapper();
      }
    case 'title':
      if (!obj.isNew) {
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
              onChange?.(field, obj[field]);
            }}
          />
        );
      } else {
        return selectOptionWrapper();
      }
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
            onChange?.(field, obj[field]);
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
