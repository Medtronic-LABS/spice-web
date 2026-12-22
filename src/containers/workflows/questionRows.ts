// UHIS-3425 (WB1-6): turns a form's JSON into the sections and question rows of the workflow page's Questions step.
// Read-only: this builds what is shown; editing goes through the existing field editor.

export interface IQuestionRow {
  id: string;
  /** 1-based position over the whole form, as the prototype numbers them. */
  number: number;
  /** The section (family) the question is in. */
  family: string;
  label: string;
  /** "Integer", "Radio input", ... */
  type: string;
  unit?: string;
  required: boolean;
  hasHint: boolean;
  /** How many other questions this one's answer shows, hides or enables. */
  controls: number;
  /** "Shown when ..." from other questions' conditions and the question's own gestational-age or age rule. */
  shownWhen?: string;
  hiddenByDefault: boolean;
  /** Hidden by default and nothing in the form shows it: the app's own code decides (camp date, SK and SS for FO/PO). */
  shownByApp: boolean;
}

export interface ISection {
  id: string;
  title: string;
  rows: IQuestionRow[];
}

// '3' is the app's phone keypad: the forms also use it for blood pressure, tablets taken and other whole numbers
const INPUT_TYPES: Record<string, string> = { '2': 'Integer', '3': 'Integer', '8192': 'Decimal' };
const PHONE_KEYPAD = '3';

const VIEW_TYPES: Record<string, string> = {
  SingleSelectionView: 'Radio input',
  RadioGroup: 'Radio input',
  Spinner: 'Select input',
  DialogCheckbox: 'Multi-select',
  MultiSelectSpinner: 'Multi-select',
  CheckBox: 'Checkbox',
  DatePicker: 'Date',
  AgeOrDob: 'Age or date of birth',
  BP: 'Blood pressure',
  QRView: 'QR code',
  TextLabel: 'Information',
  InformationLabel: 'Information',
  ExpandableInstruction: 'Information',
  Instruction: 'Information'
};

/** The type a question shows: its view type, and for a text box what kind of text. */
export const typeOf = (field: any): string => {
  if (field.viewType === 'EditText') {
    const inputType = String(Math.trunc(Number(field.inputType)));
    if (inputType === PHONE_KEYPAD && /phone/i.test(String(field.id))) {
      return 'Phone number';
    }
    return INPUT_TYPES[inputType] ?? 'Text';
  }
  return VIEW_TYPES[field.viewType] ?? String(field.viewType);
};

const labelOf = (field: any): string =>
  field?.title && String(field.title).trim() ? String(field.title) : String(field?.id ?? '');

/** An option's name for a stored value (options are matched by id, then by value). */
const optionName = (source: any, value: unknown): string => {
  const options: any[] = Array.isArray(source?.optionsList) ? source.optionsList : [];
  const match = options.find(
    (o) => o && typeof o === 'object' && (String(o.id) === String(value) || String(o.value) === String(value))
  );
  return match?.name ? String(match.name) : String(value);
};

/** One condition of a source question, in words: "is Yes", "is one of A or B", "is at least 12". Undefined when it checks nothing. */
const predicate = (source: any, condition: any): string | undefined => {
  if (condition.eq !== undefined && condition.eq !== null && condition.eq !== '') {
    return `is ${optionName(source, condition.eq)}`;
  }
  if (Array.isArray(condition.eqList) && condition.eqList.length) {
    return `is ${condition.eqList.map((v: unknown) => optionName(source, v)).join(' or ')}`;
  }
  if (typeof condition.lengthGreaterThan === 'number') {
    return `has more than ${condition.lengthGreaterThan} characters`;
  }
  const parts: string[] = [];
  if (typeof condition.greaterThanOrEqual === 'number') {
    parts.push(`at least ${condition.greaterThanOrEqual}`);
  }
  if (typeof condition.lessThanOrEqual === 'number') {
    parts.push(`at most ${condition.lessThanOrEqual}`);
  }
  return parts.length ? `is ${parts.join(' and ')}` : undefined;
};

const CONTEXT_NAMES: Record<string, string> = {
  gestationalWeeks: 'gestational age (weeks)',
  ageMonths: 'age (months)'
};

/** A field's own context rule in words: "Shown when gestational age (weeks) is above 12 (shown when the age is not known)". */
export const contextRuleSentence = (rule: any): string | undefined => {
  const name = CONTEXT_NAMES[rule?.context];
  if (!name) {
    return undefined;
  }
  const bounds: string[] = [];
  if (typeof rule.greaterThan === 'number') bounds.push(`above ${rule.greaterThan}`);
  if (typeof rule.greaterThanOrEqual === 'number') bounds.push(`at least ${rule.greaterThanOrEqual}`);
  if (typeof rule.lessThan === 'number') bounds.push(`below ${rule.lessThan}`);
  if (typeof rule.lessThanOrEqual === 'number') bounds.push(`at most ${rule.lessThanOrEqual}`);
  const when = bounds.length ? `${name} is ${bounds.join(' and ')}` : name;
  return `Shown when ${when} (${rule.whenUnknown === 'hide' ? 'hidden' : 'shown'} when it is not known)`;
};

/** For each question id, what the other questions' conditions say about it. */
const sentencesByTarget = (fields: any[]): Record<string, string> => {
  const clauses: Record<string, Record<string, string[]>> = {};
  fields.forEach((source) => {
    (Array.isArray(source.condition) ? source.condition : []).forEach((condition: any) => {
      const what = predicate(source, condition);
      if (!condition?.targetId || !what) {
        return;
      }
      const verb = verbOf(condition);
      clauses[condition.targetId] = clauses[condition.targetId] || {};
      clauses[condition.targetId][verb] = [...(clauses[condition.targetId][verb] || []), `${labelOf(source)} ${what}`];
    });
  });
  return Object.fromEntries(
    Object.entries(clauses).map(([target, byVerb]) => [
      target,
      Object.entries(byVerb)
        .map(([verb, list]) => `${verb} ${list.join('; or ')}`)
        .join('. ')
    ])
  );
};

/** How a condition acts on its target, as the start of the sentence. */
const verbOf = (condition: any): string => {
  if (condition.visibility === 'gone') {
    return 'Hidden when';
  }
  if (condition.visibility === 'visible') {
    return 'Shown when';
  }
  return condition.enabled === false ? 'Disabled when' : 'Enabled when';
};

const byOrder = (a: any, b: any, key: string) => (Number(a[key]) || 0) - (Number(b[key]) || 0);

/** The sections of a form in their order, each with its questions in their order. A family with no section header keeps its name as the title. */
export const buildSections = (formLayout: any[]): ISection[] => {
  const layout = Array.isArray(formLayout) ? formLayout : [];
  const cards = layout.filter((e) => e?.viewType === 'CardView').sort((a, b) => byOrder(a, b, 'familyOrder'));
  const fields = layout.filter((e) => e && e.viewType !== 'CardView');
  const sentences = sentencesByTarget(fields);

  const familyIds = cards.map((c) => String(c.id));
  fields.forEach((f) => {
    const family = String(f.family ?? '');
    if (!familyIds.includes(family)) {
      familyIds.push(family);
    }
  });

  let number = 0;
  return familyIds
    .map((id) => {
      const card = cards.find((c) => String(c.id) === id);
      const rows: IQuestionRow[] = fields
        .filter((f) => String(f.family ?? '') === id)
        .sort((a, b) => byOrder(a, b, 'orderId'))
        .map((field) => {
          const own = contextRuleSentence(field.contextRule);
          const other = sentences[field.id];
          const targets = new Set(
            (Array.isArray(field.condition) ? field.condition : []).map((c: any) => c?.targetId).filter(Boolean)
          );
          return {
            id: String(field.id),
            number: 0,
            family: id,
            label: labelOf(field),
            type: typeOf(field),
            unit: field.unitMeasurement || undefined,
            required: field.isMandatory === true,
            hasHint: !!field.hint,
            controls: targets.size,
            shownWhen: [other, own].filter(Boolean).join('. ') || undefined,
            hiddenByDefault: field.visibility === 'gone',
            shownByApp: field.visibility === 'gone' && !other && !own
          };
        });
      return { id, title: card ? labelOf(card) : id || 'Other', rows };
    })
    .filter((section) => section.rows.length > 0)
    .map((section) => ({ ...section, rows: section.rows.map((row) => ({ ...row, number: ++number })) }));
};

/** UHIS-3832: the visit tab keys of a form entry's "visit" mark: one key or a list of keys; empty when unmarked. */
export const visitsOf = (entry: any): string[] => {
  const mark = entry?.visit;
  const list = Array.isArray(mark) ? mark : [mark];
  return list.filter((v): v is string => typeof v === 'string' && v.trim() !== '');
};

/** True when some question of the form is marked for one of these visit tabs. */
export const hasVisitMarks = (formLayout: any[], visits: string[]): boolean =>
  (Array.isArray(formLayout) ? formLayout : []).some((e) => visitsOf(e).some((v) => visits.includes(v)));

/** The form as one visit shows it: a question marked for other visits only is left out; unmarked ones are on every visit. */
export const forVisit = (formLayout: any[], visit: string): any[] =>
  (Array.isArray(formLayout) ? formLayout : []).filter((e) => {
    const visits = visitsOf(e);
    return !visits.length || visits.includes(visit);
  });
