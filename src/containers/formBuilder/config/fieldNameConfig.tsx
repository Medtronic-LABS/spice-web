import * as React from 'react';
import { Field, Form } from 'react-final-form';
import { matchPath, useLocation } from 'react-router-dom';
import TextInput from '../../../components/formFields/TextInput';
import { PROTECTED_ROUTES } from '../../../constants/route';
import { convertToCaptilize } from '../../../utils/validation';
import { CustomizableFieldsKey } from '../views/view';

const FieldNameConfig = ({
  fieldMeta,
  field,
  obj,
  showLabel,
  onChange,
  selectOptionWrapper,
  setFieldNameError
}: {
  fieldMeta: any;
  field: CustomizableFieldsKey;
  obj: any;
  showLabel: boolean;
  onChange: (key?: string, val?: any) => void;
  selectOptionWrapper: (isNew: boolean, fieldName: string) => React.ReactElement;
  setFieldNameError: (value: any, objId: any) => void;
}): React.ReactElement => {
  const { pathname } = useLocation();
  const isAccountCustomization = Boolean(
    matchPath(pathname, { path: PROTECTED_ROUTES.accordianViewAccountWorlflowCustomizationForm, exact: true })
  );
  if (!obj.isNew || isAccountCustomization) {
    return (
      <Form
        onSubmit={() => {
          return;
        }}
        render={() => (
          <Field
            name='name'
            type='text'
            render={({ input }) => (
              <TextInput
                {...input}
                label={fieldMeta[field]?.label || (field as string)}
                disabled={!obj.customizableFields?.[field]}
                isShowLabel={showLabel}
                required={true}
                value={obj[field]}
                readOnly={!obj.customizableFields?.[field]}
                error={
                  !obj[field] ? 'Please enter the ' + fieldMeta[field]?.label.toLowerCase() || (field as string) : ''
                }
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const value = convertToCaptilize(e.target.value) as any;
                  obj[field as keyof typeof obj] = value;
                  onChange?.();
                }}
                onBlur={() => {
                  setFieldNameError(obj[field].toLowerCase().replace(/ /g, '_'), obj.id);
                  onChange?.(obj.id, obj[field]);
                }}
              />
            )}
          />
        )}
      />
    );
  } else if (!isAccountCustomization) {
    return selectOptionWrapper(obj.isNew, obj[field]) as React.ReactElement;
  } else {
    return {} as React.ReactElement;
  }
};

export default FieldNameConfig;
