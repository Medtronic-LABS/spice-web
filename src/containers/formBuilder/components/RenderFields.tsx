import { Field } from 'react-final-form';
import { useParams } from 'react-router-dom';
import Checkbox from '../../../components/formFields/Checkbox';
import { checkifNumberIncDecimal, isWholeNumber, convertToCaptilize } from '../../../utils/validation';
import { InputTypes } from '../config/BaseFieldConfig';
import { inputTypesSwitch, isEditableFields, unitMeasurementFields } from '../utils/FieldUtils';
import ConditionConfig from './fieldUI/ConditionConfig';
import OptionList from './fieldUI/OptionList';
import Questionnaire from './fieldUI/Questionnaire';
import SelectFieldWrapper from './fieldUI/SelectFieldWrapper';
import TextFieldWrapper from './fieldUI/TextFieldWrapper';
import TextInputArray from './fieldUI/TextInputArray';

interface IMatchParams {
  form: string;
}

const filterByGetMetaViewTypes: { [K: string]: string[] } = {
  RadioGroup: ['checkbox', 'radio']
};

const RenderFields = ({
  obj,
  name,
  fieldName,
  inputProps,
  form,
  unAddedFields,
  targetIds,
  isNew,
  newlyAddedIds,
  handleUpdateFieldName,
  isAccountCustomization,
  newlyAddedAccCustmIds
}: any) => {
  // Toggle text field component to select component on disable mode
  const { form: formType } = useParams<IMatchParams>();

  if (fieldName === 'fieldName') {
    inputProps.component = !isNew || isAccountCustomization ? 'TEXT_FIELD' : 'SELECT_INPUT';
  }
  // change to questionaire component on mental health view
  if (fieldName === 'optionsList' && obj.viewType === 'MentalHealthView') {
    inputProps.component = 'QUESTIONNAIRE';
  }
  // disabled fields based on run time conditions
  if (!isNew && (fieldName === 'fieldName' || fieldName === 'inputType')) {
    inputProps.disabled = true;
  }
  if (
    obj?.isNeededDefault &&
    (fieldName === 'isMandatory' || fieldName === 'visibility' || fieldName === 'isEnabled')
  ) {
    inputProps.disabled = true;
  }
  // hide fields based on run time condition
  if (fieldName === 'isEditable' && (!isEditableFields.includes(obj.id) || formType !== 'enrollment')) {
    return null;
  }
  if (fieldName === 'fieldName' && isAccountCustomization) {
    return null;
  }
  if (fieldName === 'unitMeasurement' && !unitMeasurementFields.includes(obj.id)) {
    return null;
  }

  switch (inputProps?.component) {
    case 'CHECKBOX': {
      return (
        <div className={`col-sm-4 ${fieldName === 'disableFutureDate' ? 'col-4' : 'col-lg-2'}`}>
          <div className='h-100 d-flex align-item-center py-1'>
            <Field
              name={`${name}.${fieldName}`}
              type='checkbox'
              render={({ input }) => (
                <Checkbox
                  disabled={inputProps?.disabled}
                  readOnly={inputProps?.disabled}
                  switchCheckbox={false}
                  label={inputProps?.label}
                  {...input}
                />
              )}
            />
          </div>
        </div>
      );
    }
    case 'SELECT_INPUT': {
      let options: any = inputProps?.options || [];
      let parseFn = (val: any) => val;
      let value = obj[fieldName] || null;

      // parse as number
      if (fieldName === 'orientation') {
        options = inputProps?.options;
        parseFn = (val: any) => Number(val?.key);
        value = options?.find(({ key }: any) => obj[fieldName] === Number(key)) || null;
      }
      // parse as string
      if (fieldName === 'visibility' || fieldName === 'family' || fieldName === 'totalCount') {
        options = inputProps?.options;
        parseFn = (val: any) => val?.key;
        value = options?.find(({ key }: any) => obj[fieldName] === key) || null;
      }
      // parse with custom key
      if (fieldName === 'defaultValue') {
        options = obj.optionsList;
        parseFn = (val: any) => val?.id;
        value = options?.find(({ id }: any) => obj[fieldName] === id) || null;
      }
      // parse with custom logic
      if (fieldName === 'inputType') {
        options = inputProps?.options;
        parseFn = (val: any) => {
          inputTypesSwitch(Number(val?.key), obj);
          return Number(val?.key);
        };
        value = options?.find(({ key }: any) => obj[fieldName] === Number(key)) || {
          key: -1,
          label: 'Text'
        };
      }
      if (fieldName === 'unitMeasurement') {
        options = inputProps?.options;
        parseFn = (val: any) => {
          inputTypesSwitch(obj.inputType, obj);
          return val?.key;
        };
        value = options?.find(({ key }: any) => obj[fieldName] === key) || inputProps?.options[0];
      }
      // parse with custom options list
      if (fieldName === 'fieldName') {
        // Ignore current field id
        const newlyAddedFieldIds: any = newlyAddedIds.filter((fieldId: string) => fieldId !== obj.id);
        // filter newly added fields from allowed fields
        const filteredOptions = unAddedFields.filter((item: any) => !newlyAddedFieldIds.includes(item.key));
        // filter allowed fields based on getMeta types
        options = filteredOptions.filter(({ type }: { type: any }) =>
          Object.keys(filterByGetMetaViewTypes).includes(obj?.viewType)
            ? filterByGetMetaViewTypes[obj?.viewType].includes(type)
            : !([].concat(...(Object.values(filterByGetMetaViewTypes) as any[])) as any[]).includes(type)
        );
        parseFn = (val: any) => {
          if (val?.label && val?.label !== obj[fieldName]) {
            handleUpdateFieldName(obj.family, obj.id, val.key, val.label);
          }
          return val?.label;
        };
        value = options?.find(({ label }: any) => obj[fieldName] === label);
      }

      return (
        <div className='col-4'>
          <SelectFieldWrapper
            name={`${name}.${fieldName}`}
            customValue={value}
            customOptions={options}
            customParseFn={parseFn}
            inputProps={inputProps}
          />
        </div>
      );
    }

    // Custom Field UI
    case 'INSTRUCTIONS': {
      const fieldVal = obj[fieldName]?.length ? obj[fieldName] : [''];
      return (
        <div className='col-12'>
          <Field name={`${name}.${fieldName}`}>
            {(props) => (
              <>
                <TextInputArray
                  label={inputProps?.label || ''}
                  defaultValue={fieldVal as unknown as string[]}
                  required={false}
                  onChange={(value: string[]) => {
                    form.mutators.setValue(`${name}.${fieldName}`, value);
                  }}
                />
              </>
            )}
          </Field>
        </div>
      );
    }
    case 'OPTION_LIST': {
      return (
        <div className='col-4'>
          <OptionList field={fieldName} name={`${name}.${fieldName}`} obj={obj} form={form} inputProps={inputProps} />
        </div>
      );
    }
    case 'QUESTIONNAIRE': {
      return (
        <Questionnaire
          label={'Questionnaire'}
          defaultValue={obj[fieldName]}
          required={false}
          onChange={(value: any) => {
            fieldName[fieldName] = value;
          }}
        />
      );
    }
    case 'CONDITION_CONFIG': {
      return (
        <ConditionConfig
          field={fieldName}
          name={`${name}.${fieldName}`}
          obj={obj}
          form={form}
          targetIds={targetIds}
          unAddedFields={unAddedFields}
          newlyAddedIds={newlyAddedIds}
        />
      );
    }
    case 'TEXT_FIELD':
    default: {
      let parseFn = (value: any) => value;
      let customOnBlurFn = (value: any) => value;

      if (fieldName === 'title') {
        if (isAccountCustomization) {
          inputProps.customValidator = (propsValue: any) => {
            let error = '';
            const otherDisplayNames: any[] = [];
            Object.entries(newlyAddedAccCustmIds).forEach(([key, value]) => {
              if (!!obj.newlyAddedAccFieldId && key !== obj.newlyAddedAccFieldId) {
                otherDisplayNames.push(value);
              }
            });
            if (propsValue?.includes('.')) {
              error = 'Cannot have "." in ';
            }
            if (!isNaN(propsValue)) {
              error = 'Invalid ';
            }
            if (otherDisplayNames.includes(propsValue)) {
              error = 'Cannot enter duplicate ';
            }
            return error;
          };
          customOnBlurFn = ({ target: { value: displayName } }: any) => {
            newlyAddedAccCustmIds[obj.newlyAddedAccFieldId] = displayName;
            const otherDisplayNames: any[] = [];
            Object.entries(newlyAddedAccCustmIds).forEach(([key, value]) => {
              if (!!obj.newlyAddedAccFieldId && key !== obj.newlyAddedAccFieldId) {
                otherDisplayNames.push(value);
              }
            });
            if (
              !otherDisplayNames.includes(displayName) &&
              !newlyAddedIds.includes(displayName) &&
              displayName &&
              isNaN(displayName) &&
              !displayName.includes('.')
            ) {
              handleUpdateFieldName(obj.family, obj.id, displayName, displayName);
            }
          };
        }
        parseFn = (value: any) => {
          return value.trimStart();
        };
      }

      if (fieldName === 'interval' && inputProps?.type === 'interval') {
        inputProps.customValidator = (propsValue: any) => {
          const intervalCount = (Number(obj.endValue) - Number(obj.startValue)) / 15;
          const roundedInterval = Math.round(intervalCount);
          const showIntervalError =
            intervalCount <= 0 ||
            Number(propsValue) <= roundedInterval ||
            Number(propsValue) >= obj.endValue ||
            Number(propsValue) <= 0;
          return showIntervalError ? `The interval value should be between ${roundedInterval} and ${obj.endValue}` : '';
        };
        parseFn = (value: any) => (isWholeNumber(value) ? value : null);
      }

      if (inputProps?.type === 'sliderValue') {
        parseFn = (value: any) => {
          obj.interval = null;
          return isWholeNumber(value) ? value : null;
        };
      }
      if (fieldName === 'fieldName') {
        parseFn = (value: any) => convertToCaptilize(value) as any;
      }
      if (inputProps?.type === 'number') {
        parseFn = (value: any) => (!!Number(value) ? Number(value) : null);
      }
      if (inputProps?.type === 'decimal' || obj.inputType === InputTypes.DECIMAL) {
        parseFn = (value: any) => (checkifNumberIncDecimal(value) ? value : null);
      }

      return (
        <div className='col-4'>
          <TextFieldWrapper
            name={`${name}.${fieldName}`}
            customValue={obj.fieldName}
            customParseFn={parseFn}
            inputProps={inputProps}
            customOnBlurFn={customOnBlurFn}
            fieldName={fieldName}
          />
        </div>
      );
    }
  }
};

export default RenderFields;
