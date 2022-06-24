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
          obj.customizableFields.minValue = false;
          obj.customizableFields.maxValue = false;
          obj.customizableFields.contentLength = false;
          obj.customizableFields.minLength = true;
          obj.customizableFields.maxLength = true;
      }
    }
    return '';
  };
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
          onChange?.(field, obj[field]);
          inputTypesSwitch(obj[field], true);
        }}
        options={(fieldMeta[field]?.options || []) as ISelectFormOptions[]}
      />
      {inputTypesSwitch(obj[field])}
    </>
  );
};

export default InputTypeConfig;
