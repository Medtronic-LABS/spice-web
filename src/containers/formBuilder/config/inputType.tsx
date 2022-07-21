import * as React from 'react';
import { ISelectFormOptions } from '../../../components/formFields/SelectInput';
import { CustomizableFieldsKey } from '../views/view';
import { SelectWrapper } from './config';

export const InputTypes = {
  PHONE_NUMBER: 3,
  NUMBER: 2,
  DECIMAL: 8192,
  DEFAULT: -1
};

export const inputTypesSwitch = (
  obj: any,
  fieldValue: number,
  setErrorCollector: React.Dispatch<React.SetStateAction<{}>>,
  isUnitChanged = false
) => {
  if (obj.isNew || isUnitChanged) {
    const inputTypeChangeFn = (trueFields: string[]) => {
      const inputTypeRelatedFields = {
        minValue: false,
        maxValue: false,
        maxLength: false,
        minLength: false,
        contentLength: false
      };
      trueFields.forEach((field) => ((inputTypeRelatedFields as any)[field] = true));
      let currentErrorCollector = {};
      for (const [key, value] of Object.entries(inputTypeRelatedFields)) {
        currentErrorCollector = {
          ...currentErrorCollector,
          [`${obj.family}.${obj.id}.${key}`]: {
            isValid: !value,
            family: obj.family,
            id: obj.id,
            field: key
          }
        };
        obj.customizableFields[key] = value;
        obj[key] = value ? null : undefined;
      }
      setErrorCollector((prev) => ({
        ...prev,
        ...currentErrorCollector
      }));
    };
    switch (fieldValue) {
      case InputTypes.NUMBER:
      case InputTypes.DECIMAL:
        inputTypeChangeFn(['minValue', 'maxValue']);
        break;
      case InputTypes.PHONE_NUMBER:
        inputTypeChangeFn(['contentLength']);
        break;
      case InputTypes.DEFAULT:
      default:
        inputTypeChangeFn(['minLength', 'maxLength']);
    }
  }
};

const InputTypeConfig = ({
  fieldMeta,
  field,
  obj,
  showLabel,
  onChange,
  setErrorCollector
}: {
  fieldMeta: any;
  field: CustomizableFieldsKey;
  obj: any;
  showLabel: boolean;
  onChange: (key?: string, val?: any) => void;
  setErrorCollector: React.Dispatch<React.SetStateAction<{}>>;
}) => {
  React.useEffect(() => {
    inputTypesSwitch(obj, obj[field], setErrorCollector);
  }, [field, obj, setErrorCollector]);
  return (
    <>
      <SelectWrapper
        label={showLabel ? fieldMeta[field]?.label : undefined}
        defaultValue={
          ((fieldMeta[field]?.options || []).find(
            ({ key }: { key: any }) => Number(obj[field]) === Number(key)
          ) as ISelectFormOptions) || {
            key: -1,
            label: 'Text'
          }
        }
        required={true}
        disabled={!obj.customizableFields?.[field]}
        onChange={(value: { label: string; key: string }) => {
          obj[field] = value?.key || value;
          inputTypesSwitch(obj, obj[field], setErrorCollector);
          onChange?.(field, obj[field]);
        }}
        options={(fieldMeta[field]?.options || []) as ISelectFormOptions[]}
      />
    </>
  );
};

export default InputTypeConfig;
