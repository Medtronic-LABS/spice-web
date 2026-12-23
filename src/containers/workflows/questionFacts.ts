import { buildSections, typeOf } from './questionRows';

export interface IQuestionFact {
  label: string;
  values: string[];
}

const has = (value: unknown) => value !== undefined && value !== null && value !== '';
const texts = (value: unknown): string[] => (Array.isArray(value) ? value : [value]).filter(has).map(String);

/** "at least 35, at most 300"; a whole number stored as 35.0 reads 35. */
const range = (min: unknown, max: unknown, unit = ''): string[] => {
  const parts = [has(min) && `at least ${Number(min)}`, has(max) && `at most ${Number(max)}`].filter(Boolean);
  return parts.length ? [`${parts.join(', ')}${unit}`] : [];
};

/**
 * PRD V1 UC-04: everything about a question besides its name, in words, for the read-only part of "Edit display name".
 * Only what the question has is listed; nothing here changes the form.
 */
/** When the question is shown, in words. */
const shownWhenText = (row: { shownWhen?: string; shownByApp?: boolean } | undefined): string => {
  if (row?.shownWhen) {
    return row.shownWhen;
  }
  return row?.shownByApp ? 'The app decides when to show it' : 'Always';
};

export const questionFacts = (formLayout: any[], fieldId: string): IQuestionFact[] => {
  const field = formLayout.find((e) => e?.id === fieldId);
  if (!field) {
    return [];
  }
  const sections = buildSections(formLayout);
  const rows = sections.flatMap((section) => section.rows);
  const row = rows.find((r) => r.id === String(fieldId));
  const labelOfId = (id: string) => rows.find((r) => r.id === id)?.label ?? id;
  const controlled = Array.from(
    new Set(texts((Array.isArray(field.condition) ? field.condition : []).map((c: any) => c?.targetId)))
  );
  const options = (Array.isArray(field.optionsList) ? field.optionsList : []).map((o: any) =>
    o && typeof o === 'object' ? (o.name ?? o.value ?? o.id) : o
  );

  return [
    { label: 'Question ID', values: [String(field.id)] },
    { label: 'Section', values: texts(sections.find((s) => s.id === row?.family)?.title) },
    { label: 'Type', values: [typeOf(field)] },
    { label: 'Mandatory', values: [field.isMandatory ? 'Yes' : 'No'] },
    { label: 'Options', values: texts(options) },
    { label: 'Unit', values: texts(field.unitMeasurement) },
    { label: 'Allowed value', values: range(field.minValue, field.maxValue) },
    { label: 'Length', values: range(field.minLength, field.maxLength, ' characters') },
    { label: 'Placeholder', values: texts(field.hint) },
    { label: 'Help', values: [...texts(field.infoTitle), ...texts(field.instructions)] },
    { label: 'Error message', values: texts(field.errorMessage) },
    {
      label: 'When it is shown',
      values: [shownWhenText(row)]
    },
    { label: 'Its answer controls', values: controlled.map(labelOfId) }
  ].filter((fact) => fact.values.length > 0);
};
