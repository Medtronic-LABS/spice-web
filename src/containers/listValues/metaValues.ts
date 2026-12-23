import { IMetaValue, IMetaValueEdit } from '../../services/metaValuesAPI';

// `code` is the server's second language from its culture table (useSecondLanguage); undefined when there is none.

/** The value's label in that language, '' when it has none. */
export const labelOf = (v: IMetaValue, code?: string): string => (code ? (v.displayValues?.[code] ?? '') : '');

/** A blank label removes the key, so the value shows its default name; other languages are kept. */
export const withLabel = (v: IMetaValue, code: string | undefined, text: string): IMetaValue => {
  if (!code) return v;
  const { [code]: _dropped, ...others } = v.displayValues || {};
  return { ...v, displayValues: text.trim() ? { ...others, [code]: text } : others };
};

/** '' -> null (leave the order to the server); digits -> number; other text is kept so the server's message names it. */
export const toOrder = (text: string): number | null => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : null);

export const isChanged = (a: IMetaValue, b: IMetaValue, code?: string): boolean =>
  a.name.trim() !== b.name.trim() ||
  a.displayOrder !== b.displayOrder ||
  a.active !== b.active ||
  labelOf(a, code).trim() !== labelOf(b, code).trim();

export const toEdit = (v: IMetaValue): IMetaValueEdit => ({
  name: v.name.trim(),
  displayOrder: v.displayOrder,
  active: v.active,
  displayValues: Object.fromEntries(Object.entries(v.displayValues || {}).map(([k, t]) => [k, t.trim()]))
});

export const toNew = (category: string, value: string, name: string, label: string, code?: string): IMetaValueEdit => ({
  category,
  value: value.trim(),
  name: name.trim(),
  ...(code && label.trim() ? { displayValues: { [code]: label.trim() } } : {})
});
