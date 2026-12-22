import { IMenuAdmin, IMenuItemEdit } from '../../services/menuAPI';

export interface IRow {
  name: string;
  on: boolean;
  displayValue: string;
  labels: Record<string, string>;
}

// A letter of any script but Latin (English). Built with RegExp: the es6 target does not allow \p{...} in a literal.
const NON_LATIN_LETTER = new RegExp(String.raw`(?!\p{Script=Latin})\p{L}`, 'u'); // NOSONAR: see above

/** True when the text has letters of a non-Latin script, which is how a stored default label can already be in the
 * second language (e.g. Bangla). A second language written in Latin letters cannot be told apart from English. */
export const isNonLatin = (text: string) => NON_LATIN_LETTER.test(text);

/** 'MY PATIENTS' -> 'My Patients': the default label of a tab that has none yet. */
export const titleCase = (name: string) =>
  name.toLowerCase().replaceAll(/\b\w/g, (c) => c.toUpperCase());

/**
 * Enabled items first, in their stored order, then the remaining allowed items switched off.
 * @param language the server's second language code (culture table), undefined when there is none
 */
export const toRows = (menu: IMenuAdmin, language?: string): IRow[] => {
  const labelFor = (code: string, name: string) =>
    menu.labelsByCulture?.[code]?.find((i) => i.name === name)?.displayValue;
  const codes = Object.keys(menu.labelsByCulture || {});
  const row = (name: string, on: boolean, displayValue: string): IRow => {
    const labels: Record<string, string> = Object.fromEntries(
      codes.flatMap((c) => (labelFor(c, name) ? [[c, labelFor(c, name) as string]] : []))
    );
    // Handsets show the stored default label when the second language has no label, so show it here when it is
    // already written in that language.
    if (language && !labels[language] && isNonLatin(displayValue)) labels[language] = displayValue;
    return { name, on, displayValue, labels };
  };
  const enabled = menu.items.map((i) => row(i.name, true, i.displayValue));
  const rest = menu.allowedItems.filter((n) => !menu.items.some((i) => i.name === n)).map((n) => row(n, false, titleCase(n)));
  return [...enabled, ...rest];
};

/** Only enabled rows are sent; their position is the order. Blank culture labels fall back to the default label. */
export const toItems = (rows: IRow[]): IMenuItemEdit[] =>
  rows
    .filter((r) => r.on)
    .map((r) => ({
      name: r.name,
      displayValue: r.displayValue.trim(),
      labels: Object.fromEntries(Object.entries(r.labels).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()]))
    }));

export const move = (rows: IRow[], from: number, to: number): IRow[] => {
  if (to < 0 || to >= rows.length) return rows;
  const next = [...rows];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};
