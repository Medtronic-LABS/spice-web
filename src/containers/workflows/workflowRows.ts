import { getClinicalWorkflows, IClinicalForm } from '../../services/clinicalFormsAPI';

// UHIS-3422: the rows of the Workflows list. A row groups the clinical forms of one workflow as the prototype shows it;
// rows follow our form types. The rows come only from the server (GET /clinical-forms/workflows, the same list with the
// Workflow Builder on or off), which reads them from data (the workflow_catalog table each server is seeded with), so a
// country changes them without a code change; nothing about workflows is kept here. A form that is in no row (the
// legacy neonatal, iccm and other_symptoms forms, forms of inactive workflows) is not listed.

/** One visit tab of Step 2: the code a form entry's "visit" mark uses, and the tab's title. */
export interface IVisitTab {
  key: string;
  name: string;
}

export interface IRowDef {
  key: string;
  name: string;
  /** Form types of the row, in the order they are offered. */
  formTypes: string[];
  /** What a health worker sees for it in the app; none for the registration forms, which are not a tile. */
  shownAs?: string;
  /** Forms of the workflow the builder does not show or change in this version (the summary forms). */
  viewOnlyForms?: string[];
  /** Sections the builder does not show or change in this version (Cataract's referral). */
  viewOnlySections?: string[];
  /**
   * UHIS-3832: the visit tabs of Step 2, in order, as many as the workflow has, for a workflow whose form the app shows
   * differently by visit; a question marked "visit" (one tab key or a list) is in those tabs only, any other in all.
   */
  visitTabs?: IVisitTab[];
  /** The read-only App rules text (PRD AC-04), with {rule} placeholders for the visit rules' values. */
  appRules?: string[];
  /** What those rules read from the member's records (PRD 4.4). */
  appInputs?: string[];
}

/** What a manifest role code is called on the page. */
/** The latest of ISO times (they compare as text), or null when there is none. */
const latestOf = (times: string[]): string | null => {
  let latest: string | null = null;
  for (const time of times) {
    if (latest === null || time > latest) {
      latest = time;
    }
  }
  return latest;
};

export const ROLE_LABELS: Record<string, string> = {
  SK: 'Shasthya Kormi (SK)',
  FO_PO: 'Field / Program Organiser',
  CHCP: 'CHCP',
  NURSE: 'Nurse'
};

export interface IWorkflowRow {
  key: string;
  name: string;
  initials: string;
  forms: IClinicalForm[];
  /** Role names for the chips; empty when the workflow has no manifest roles ("not set"). */
  roleLabels: string[];
  /** The latest time an admin saved any form of the row; null until one has. */
  lastEditedAt: string | null;
  /** The clinical workflow behind the row (its `workflowName`); undefined for the registration forms. */
  workflowName?: string;
  /** The form a click on the row opens, and the row's permanent id (the key the app and reports use). */
  openFormType: string;
  /** What a health worker sees for it in the app, when it is a tile. */
  shownAs?: string;
  /** False when the workflow behind the row is switched off. A row with no workflow row is always on. */
  active: boolean;
  /** Forms and sections the builder leaves out (view-only in this version); they stay in the form and on the phone. */
  viewOnlyForms: string[];
  viewOnlySections: string[];
  /** The visit tabs of Step 2, in order; empty when the workflow has none. */
  visitTabs: IVisitTab[];
  /** The read-only App rules text and inputs from the workflow_catalog table; empty when it has none. */
  appRules: string[];
  appInputs: string[];
}

/** What a form is, for the visit tabs; the three registration forms are different screens and need names. */
const FORM_LABELS: Record<string, string> = {
  household_member_registration: 'Household member',
  external_member_registration: 'External member',
  registration: 'Community patient (NCD)',
  enrollment: 'Nurse enrollment'
};

export const formLabel = (formType: string): string => FORM_LABELS[formType] ?? formType;

/** "Member registration" gives "MR"; one word gives its first two letters. */
export const initialsOf = (name: string): string => {
  const words = name.split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
};

/** The server's rows (key, name, forms, what health workers see, what is view-only, visit tabs, App rules); a failed read is passed on. */
export const loadRowDefs = (): Promise<IRowDef[]> =>
  Promise.resolve()
    .then(() => getClinicalWorkflows())
    .then(({ data }) => {
      const rows: {
        key: string;
        name: string;
        formTypes: string[];
        shownAs?: string | null;
        viewOnlyForms?: string[] | null;
        viewOnlySections?: string[] | null;
        visitTabs?: IVisitTab[] | null;
        appRules?: string[] | null;
        appInputs?: string[] | null;
      }[] = data?.entityList || [];
      return rows.map(
        ({ key, name, formTypes, shownAs, viewOnlyForms, viewOnlySections, visitTabs, appRules, appInputs }) => ({
          key,
          name,
          formTypes,
          shownAs: shownAs ?? undefined,
          viewOnlyForms: viewOnlyForms ?? [],
          viewOnlySections: viewOnlySections ?? [],
          visitTabs: visitTabs ?? [],
          appRules: appRules ?? [],
          appInputs: appInputs ?? []
        })
      );
    });

/**
 * The forms of the workflow list itself, for the builder (V1): it needs only which forms a workflow has, so a user with
 * the builder's permissions does not need the Phase 3 forms API.
 */
export const formsOfDefs = (defs: IRowDef[]): IClinicalForm[] =>
  defs.flatMap((def) => def.formTypes.map((formType) => ({ id: 0, formType, workflowName: null, fieldCount: null })));

/** The rows for the forms the server sent, in the order of the row list; a row with no form is left out. */
export const buildRows = (forms: IClinicalForm[], defs: IRowDef[]): IWorkflowRow[] =>
  defs.flatMap((def) => {
    const found = def.formTypes
      .map((type) => forms.find((form) => form.formType === type))
      .filter((form): form is IClinicalForm => !!form);
    if (!found.length) {
      return [];
    }
    const codes = found
      .flatMap((form) => form.tileRoles || [])
      .filter((code, index, all) => all.indexOf(code) === index);
    const edited = found.map((form) => form.lastEditedAt).filter((time): time is string => !!time);
    return [
      {
        key: def.key,
        name: def.name,
        initials: initialsOf(def.name),
        forms: found,
        roleLabels: codes.map((code) => ROLE_LABELS[code] ?? code),
        lastEditedAt: latestOf(edited),
        workflowName: found.find((form) => form.workflowName)?.workflowName ?? undefined,
        openFormType: found[0].formType,
        shownAs: def.shownAs,
        active: !found.some((form) => form.workflowActive === false),
        viewOnlyForms: def.viewOnlyForms ?? [],
        viewOnlySections: def.viewOnlySections ?? [],
        visitTabs: def.visitTabs ?? [],
        appRules: def.appRules ?? [],
        appInputs: def.appInputs ?? []
      }
    ];
  });

/** A row matches a search that is part of its name or of one of its role names, ignoring case. */
export const matchesSearch = (row: IWorkflowRow, query: string): boolean => {
  const q = query.trim().toLowerCase();
  return !q || row.name.toLowerCase().includes(q) || row.roleLabels.some((role) => role.toLowerCase().includes(q));
};

/** "10 Nov 2026" in UTC, so it reads the same wherever the page is opened. */
export const formatEdited = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** The row key for a form type, or undefined when the form is in no row (it is not listed). */
export const rowKeyForForm = (formType: string, defs: IRowDef[]): string | undefined =>
  defs.find((def) => def.formTypes.includes(formType))?.key;
