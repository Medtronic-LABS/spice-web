import { Field } from 'react-final-form';
import TextInput from '../../../../components/formFields/TextInput';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../../../hooks/useSecondLanguage';
import { CULTURE_TEXT_PAIRS, isTranslationStale, parseCultureText } from '../../utils/CultureFields';

/**
 * Second-language text input (the server's culture table) shown next to its English field (title, placeholder,
 * error message). Empty means "no translation" and is stored as nothing. Warns when the English text was changed
 * and the translation was not.
 */
export const CultureTextField = ({ name, fieldName, obj, inputProps }: any) => {
  const language = useSecondLanguage();
  const stale = isTranslationStale(obj, fieldName as keyof typeof CULTURE_TEXT_PAIRS);
  return (
    <div className='col-4' data-testid='culture-text-field'>
      <Field name={`${name}.${fieldName}`} parse={parseCultureText}>
        {({ input }) => (
          <TextInput
            {...input}
            value={input.value || ''}
            label={inputProps?.label}
            required={false}
            disabled={!!inputProps?.disabled}
            lang={language?.code}
            helpertext={
              stale ? (
                <span className='danger-text' data-testid='culture-stale-warning'>
                  The English text changed. Please update the {language?.name || NO_LANGUAGE_NAME} text too.
                </span>
              ) : null
            }
          />
        )}
      </Field>
    </div>
  );
};

/**
 * Second-language text for each option of a select / radio field. The English option text and value stay locked
 * (they are stored values); only `cultureValue` can be edited here.
 */
export const OptionCultureInputs = ({ name, obj, field }: any) => {
  const language = useSecondLanguage();
  const options: any[] = Array.isArray(obj[field]) ? obj[field] : [];
  if (!options.length || options.some((option) => typeof option !== 'object' || option === null)) {
    return null;
  }
  return (
    <div className='mb-0dot5' data-testid='option-culture-inputs'>
      {options.map((option, index) =>
        option.name ? (
          <Field key={option.id ?? index} name={`${name}[${index}].cultureValue`} parse={parseCultureText}>
            {({ input }) => (
              <TextInput
                {...input}
                value={input.value || ''}
                label={`Option "${option.name}" (${language?.name || NO_LANGUAGE_NAME})`}
                required={false}
                lang={language?.code}
              />
            )}
          </Field>
        ) : null
      )}
    </div>
  );
};
