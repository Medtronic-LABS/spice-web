// UHIS-3399 (P3-7): second-language ("culture") text next to the English text in the region form builder.
// The language is the server's second culture (useSecondLanguage), e.g. Bangla in Bangladesh.
// The app shows `titleCulture ?: title` (FormGenerator.kt), so an EMPTY translation must be removed,
// never saved as "": an empty string would blank the label on the handset.

/** Stands for the second language's name in the builder's labels, e.g. 'Display Name ({language})'. */
export const LANGUAGE_TOKEN = '{language}';

/** The label with the second language's name in place of the token. */
export const withLanguage = (label: string | undefined, languageName: string): string | undefined =>
  label?.split(LANGUAGE_TOKEN).join(languageName);

/** Translation key -> the English key it translates. */
export const CULTURE_TEXT_PAIRS = {
  titleCulture: 'title',
  hintCulture: 'hint',
  cultureErrorMessage: 'errorMessage'
} as const;

/** Every translation key the builder edits on a field (instructionsCulture is a list). */
export const CULTURE_KEYS: string[] = [...Object.keys(CULTURE_TEXT_PAIRS), 'instructionsCulture'];

type Texts = { [key: string]: string | undefined };

// English and translated text as loaded, per field id, so a later edit can be compared with what was there.
let originals: { [fieldId: string]: Texts } = {};

/** Remember the loaded text of every field; call once when a form is loaded into the builder. */
export const rememberOriginalTexts = (views: any[]) => {
  originals = {};
  (views || []).forEach((view) => {
    if (!view?.id) {
      return;
    }
    const texts: Texts = {};
    Object.entries(CULTURE_TEXT_PAIRS).forEach(([cultureKey, englishKey]) => {
      texts[cultureKey] = view[cultureKey];
      texts[englishKey] = view[englishKey];
    });
    originals[view.id] = texts;
  });
};

/** True when the field was loaded with no display name (a hidden helper label): it may stay blank. */
export const hadNoTitle = (fieldId: string | undefined): boolean => {
  const before = fieldId ? originals[fieldId] : undefined;
  return !!before && !before.title;
};

/** True when the English text was changed but the translation still has its loaded value. */
export const isTranslationStale = (field: any, cultureKey: keyof typeof CULTURE_TEXT_PAIRS): boolean => {
  const englishKey = CULTURE_TEXT_PAIRS[cultureKey];
  const before = originals[field?.id];
  if (!before?.[cultureKey]) {
    return false;
  }
  return (field[englishKey] || '') !== (before[englishKey] || '') && field[cultureKey] === before[cultureKey];
};

/** Empty translated text means "no translation": store nothing so the app falls back to English. */
export const parseCultureText = (value: string | undefined) => (value && value.trim() !== '' ? value : undefined);
