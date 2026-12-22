import Select from 'react-select';
import { Field } from 'react-final-form';
import TextInput from '../../../../components/formFields/TextInput';
import styles from '../../styles/FormBuilder.module.scss';
import { isValidThreshold } from '../../utils/ConditionUtils';

// UHIS-3401 (P3-9): editors for the condition checks the bundled forms use besides `eq`.
// The check stays what it was (the operator is the key the condition already has); only its value is edited.

/**
 * Number for `greaterThanOrEqual` / `lessThanOrEqual`. Kept as typed (so "3." can become "3.9" and 0 stays 0)
 * and turned into a number when the form is saved.
 */
export const ThresholdInput = ({ name, item, fieldName, config, index }: any) => (
  <div className='col-4' data-testid='threshold-input'>
    <Field
      name={`${name}[${index}]${config.name}`}
      parse={(value: string) => value}
      format={(value: any) => (value === undefined || value === null ? '' : String(value))}
      validate={(value: any) => (isValidThreshold(value) ? undefined : config.error)}
    >
      {({ input, meta }) => (
        <TextInput
          {...input}
          label={config.label}
          inputMode='decimal'
          required={true}
          disabled={!!config.disabled}
          error={meta.error && meta.touched ? config.error : ''}
          data-field={fieldName}
        />
      )}
    </Field>
  </div>
);

/**
 * Choice list for `eqList`: pick one or more options of this field. Values are option ids, as the app compares
 * ids. A stored value that is not an option any more stays visible (shown by its id) so it is not lost silently.
 */
export const EqListSelect = ({ name, item, obj, config, index }: any) => {
  const known: { id: string; name: string }[] = (Array.isArray(obj?.optionsList) ? obj.optionsList : [])
    .filter((option: any) => option && typeof option === 'object' && option.name !== '')
    .map((option: any) => ({ id: String(option.id), name: option.name }));
  const stored: string[] = Array.isArray(item?.eqList) ? item.eqList.map(String) : [];
  const options = [
    ...known,
    ...stored
      .filter((id) => !known.some((option) => option.id === id))
      .map((id) => ({ id, name: `${id} (not an option)` }))
  ];
  return (
    <div className='col-4' data-testid='eq-list-select'>
      <Field
        name={`${name}[${index}]${config.name}`}
        validate={(value: any) => (Array.isArray(value) && value.length ? undefined : config.error)}
      >
        {({ input, meta }) => (
          <div className={styles.multiSelect}>
            <label htmlFor={input.name}>{config.label}</label>
            <span className='input-asterisk'>*</span>
            <Select
              inputId={input.name}
              isMulti={true}
              isDisabled={!!config.disabled}
              options={options}
              getOptionLabel={(option: any) => option.name}
              getOptionValue={(option: any) => option.id}
              value={options.filter((option) => stored.includes(option.id))}
              onChange={(selected: any) => input.onChange((selected || []).map((option: any) => option.id))}
              placeholder='Select options'
            />
            {meta.error && meta.touched && <div className={styles.error}>{meta.error}</div>}
          </div>
        )}
      </Field>
    </div>
  );
};
