import { Field } from 'react-final-form';
import TextInput from '../../../../components/formFields/TextInput';

// UHIS-3411: editor for a field's `contextRule`, the show/hide rule on a value the form does not hold itself: the
// gestational age in weeks (ANC) or the member's age in months (child visit). The rule's context is fixed (the app only
// understands the ones listed here); the admin edits the limits and what to do when the value is not known.

export const MAX_WEEKS = 45;
export const MAX_AGE_MONTHS = 216;

/** What each context measures: its unit, its largest value, and how the editor talks about it. */
export const CONTEXTS: Record<string, { unit: string; max: number; title: string; subject: string }> = {
  gestationalWeeks: { unit: 'weeks', max: MAX_WEEKS, title: 'Show by gestational age', subject: 'age in weeks' },
  ageMonths: { unit: 'months', max: MAX_AGE_MONTHS, title: 'Show by age of the member', subject: 'age in months' }
};

const BOUNDS: { key: string; label: (unit: string) => string }[] = [
  { key: 'greaterThanOrEqual', label: (unit) => `From (${unit}, included)` },
  { key: 'greaterThan', label: (unit) => `After (${unit}, not included)` },
  { key: 'lessThanOrEqual', label: (unit) => `Up to (${unit}, included)` },
  { key: 'lessThan', label: (unit) => `Before (${unit}, not included)` }
];

/** Blank removes the bound; a number is kept as a number; other text is kept so the error shows. */
export const parseWeeks = (value: string | undefined): number | string | undefined => {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  return Number.isFinite(Number(value)) ? Number(value) : value;
};

/** An error message for a bound that is not a number from 0 to the context's largest value; undefined when fine or blank. */
export const validateWeeks = (value: unknown, max: number = MAX_WEEKS, unit: string = 'weeks'): string | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return typeof value === 'number' && value >= 0 && value <= max ? undefined : `Enter ${unit} from 0 to ${max}`;
};

/**
 * Limits are exact: "After 12" shows 12.5 and hides 12, "From 12" shows both. Leave a limit blank for no limit.
 * The unit and range follow the rule's context (weeks for gestationalWeeks, months for ageMonths).
 */
export const ContextRuleFields = ({ name, obj }: any) => {
  const disabled = obj?.readOnly === true;
  const context = CONTEXTS[obj?.contextRule?.context] ?? CONTEXTS.gestationalWeeks;
  return (
    <div className='col-12 mb-0dot5' data-testid='context-rule-fields'>
      <div className='fw-bold'>{context.title}</div>
      <small className='text-muted'>
        The field shows when the {context.subject} passes every limit set here. Leave a limit blank for no limit.
      </small>
      <div className='row g-0dot625 mt-0dot25'>
        {BOUNDS.map(({ key, label }) => (
          <div className='col-3' key={key}>
            <Field
              name={`${name}.${key}`}
              parse={parseWeeks}
              format={(value: any) => (value === undefined || value === null ? '' : String(value))}
              validate={(value: any) => validateWeeks(value, context.max, context.unit)}
            >
              {({ input, meta }) => (
                <TextInput
                  {...input}
                  label={label(context.unit)}
                  required={false}
                  inputMode='decimal'
                  disabled={disabled}
                  error={meta.error && meta.touched ? meta.error : ''}
                />
              )}
            </Field>
          </div>
        ))}
        <div className='col-3'>
          <label htmlFor={`${name}.whenUnknown`}>When the age is not known</label>
          <Field name={`${name}.whenUnknown`}>
            {({ input }) => (
              <select
                {...input}
                id={`${name}.whenUnknown`}
                className='form-select'
                disabled={disabled}
                value={input.value || 'show'}
              >
                <option value='show'>Show the field</option>
                <option value='hide'>Hide the field</option>
              </select>
            )}
          </Field>
        </div>
      </div>
    </div>
  );
};

export default ContextRuleFields;
