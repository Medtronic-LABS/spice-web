import { asText } from '../../utils/jsonCopy';
// UHIS-3427 (WB1-8): the Bangla coverage table of a workflow's forms. Rows are the texts that have a Bangla field today:
// field titles, help text, error messages and option text. Empty Bangla means "no translation" and is stored as no key,
// so the app shows the English (FormGenerator reads `titleCulture ?: title`).

export type TextKind = 'title' | 'hint' | 'error' | 'option';

export interface ITranslationRow {
  /** Unique within the workflow. */
  key: string;
  formType: string;
  fieldId: string;
  kind: TextKind;
  optionId?: string;
  /** "Section › Question" or "Section › Question › Option". */
  where: string;
  type: string;
  en: string;
  bn: string;
  done: boolean;
}

const TYPE_LABELS: Record<TextKind, string> = {
  title: 'Question',
  hint: 'Help text',
  error: 'Error message',
  option: 'Option'
};
const KEYS: Record<Exclude<TextKind, 'option'>, [string, string]> = {
  title: ['title', 'titleCulture'],
  hint: ['hint', 'hintCulture'],
  error: ['errorMessage', 'cultureErrorMessage']
};

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/** The rows of one form, in the form's order of sections and questions. */
export const buildTranslationRows = (formType: string, formLayout: any[]): ITranslationRow[] => {
  const layout = Array.isArray(formLayout) ? formLayout : [];
  const cards = layout.filter((e) => e?.viewType === 'CardView');
  const sectionTitle = (family: unknown) => text(cards.find((c) => c.id === family)?.title) || asText(family);
  const order = (e: any) => [cards.findIndex((c) => c.id === e.family), Number(e.orderId) || 0];
  const sorted = layout
    .filter(Boolean)
    .map((e, i) => ({ e, i }))
    .sort((a, b) => {
      const [fa, oa] = order(a.e);
      const [fb, ob] = order(b.e);
      return fa - fb || oa - ob || a.i - b.i;
    })
    .map(({ e }) => e);

  const rows: ITranslationRow[] = [];
  const push = (e: any, kind: TextKind, en: string, bn: string, optionId?: string, label?: string) => {
    if (!en) {
      return;
    }
    rows.push({
      key: [formType, e.id, kind, optionId ?? ''].join('|'),
      formType,
      fieldId: String(e.id),
      kind,
      optionId,
      where:
        e.viewType === 'CardView'
          ? sectionTitle(e.id)
          : [sectionTitle(e.family), text(e.title) || String(e.id), label].filter(Boolean).join(' › '),
      type: e.viewType === 'CardView' ? 'Section' : TYPE_LABELS[kind],
      en,
      bn,
      done: bn !== ''
    });
  };
  sorted.forEach((e) => {
    (Object.keys(KEYS) as Exclude<TextKind, 'option'>[]).forEach((kind) => {
      const [en, bn] = KEYS[kind];
      push(e, kind, text(e[en]), text(e[bn]));
    });
    (Array.isArray(e.optionsList) ? e.optionsList : []).forEach((o: any) => {
      push(e, 'option', text(o?.name), text(o?.cultureValue), String(o?.id ?? o?.value ?? o?.name), text(o?.name));
    });
  });
  return rows;
};

/** The layout with one Bangla text set; empty text removes the key. Returns a new layout. */
export const withTranslation = (
  formLayout: any[],
  row: Pick<ITranslationRow, 'fieldId' | 'kind' | 'optionId'>,
  value: string
): any[] => {
  const next = value.trim() === '' ? undefined : value;
  const set = (target: any, key: string) => {
    const copy = { ...target };
    if (next === undefined) {
      delete copy[key];
    } else {
      copy[key] = next;
    }
    return copy;
  };
  return formLayout.map((e) => {
    if (!e || String(e.id) !== row.fieldId) {
      return e;
    }
    if (row.kind !== 'option') {
      return set(e, KEYS[row.kind][1]);
    }
    return {
      ...e,
      optionsList: (e.optionsList || []).map((o: any) =>
        String(o?.id ?? o?.value ?? o?.name) === row.optionId ? set(o, 'cultureValue') : o
      )
    };
  });
};

export interface ICoverage {
  total: number;
  done: number;
  missing: number;
  percent: number;
}

export const coverage = (rows: ITranslationRow[]): ICoverage => {
  const done = rows.filter((r) => r.done).length;
  return {
    total: rows.length,
    done,
    missing: rows.length - done,
    percent: rows.length ? Math.round((done / rows.length) * 100) : 0
  };
};
