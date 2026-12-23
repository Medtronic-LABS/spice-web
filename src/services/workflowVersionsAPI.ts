import axios from 'axios';

import { getClinicalForm, saveClinicalForm } from './clinicalFormsAPI';

/**
 * UHIS-3819 / UHIS-3830: draft, publish, history and rollback of a whole workflow in the Workflow Builder.
 * `key` is the workflow's key in the admin portal (workflowRows.ts), e.g. 'anc' or 'pw-registration'.
 */

export interface IWorkflowDraftForm {
  formType: string;
  liveFormVersion: number;
  hasDraft: boolean;
  draftHash: string | null;
  /** The draft when there is one, else the live form. */
  formInput: string;
}

/** UHIS-3820: a problem in the draft, with where it is (e.g. anc.formLayout[weight].title). */
export interface IPolicyProblem {
  path: string;
  formType: string;
  fieldId: string | null;
  message: string;
}

export interface IWorkflowDraft {
  key: string;
  name: string;
  liveVersion: number;
  hasDraft: boolean;
  draftVersion: number | null;
  changes: string[];
  /** Errors that block publishing (UHIS-3820). */
  problems: IPolicyProblem[];
  /** Shown before publishing, never block (e.g. missing Bangla). */
  warnings: string[];
  updatedByName: string | null;
  updatedAt: string | null;
  forms: IWorkflowDraftForm[];
  /** The language the builder translates into, from the server's culture table: its code (e.g. bn) and name. */
  languageCode?: string | null;
  languageName?: string;
  /** UHIS-3821: the tile name health workers see, as in the draft, by language code; the app's own name until one is set. */
  displayName?: IDisplayName;
  /** UHIS-3821: the tile name in the live version. */
  liveDisplayName?: IDisplayName;
  /** False for workflows that are not a tile on the phone (the registrations). */
  displayNameEditable?: boolean;
  /** UHIS-3822: the age lines as in the draft, and as live. */
  eligibility?: IEligibility | null;
  liveEligibility?: IEligibility | null;
  /** False when V1 cannot change this workflow's ages (registrations, Child health visit). */
  eligibilityEditable?: boolean;
  /** "Female", or null for any gender; shown locked. */
  eligibilityGender?: string | null;
  /** The workflow that shares the same age rule on the phone (ANC ↔ PNC). */
  eligibilitySharedWith?: string | null;
  eligibilitySummary?: string | null;
}

/** UHIS-3822: one age line, e.g. Age ≥ 14 years; values in whole years, null while not filled in. */
export interface IAgeLine {
  op: string;
  value: number | null;
}

/** UHIS-3822: a workflow's age criteria; a line is absent when the workflow has no such limit. */
export interface IEligibility {
  lower?: IAgeLine;
  upper?: IAgeLine;
}

/**
 * V1 age operators (Selva, UHIS-3822): ≥ or > for the minimum (first line), ≤ or < for the maximum (second line).
 * =, ≠ and between are not offered in V1.
 */
export const AGE_OPS: Record<'lower' | 'upper', string[]> = {
  lower: ['>=', '>'],
  upper: ['<=', '<']
};
export const OP_SYMBOL: Record<string, string> = {
  '>=': '≥',
  '>': '>',
  '<=': '≤',
  '<': '<'
};

/** UHIS-3821: a workflow's display name by language code (en and the server's second language); "" keeps the app's own name. */
export type IDisplayName = Record<string, string>;

/** UHIS-3821: the longest display name, in characters, for each language. */
export const MAX_DISPLAY_NAME = 40;

export interface IWorkflowVersion {
  key: string;
  version: number;
  status: 'PUBLISHED' | 'ARCHIVED';
  formVersions: Record<string, number>;
  changes: string[];
  publishedByName: string | null;
  publishedAt: string | null;
}

/** UHIS-3824: Workflow Builder permission keys. */
export const WORKFLOW_KEYS = {
  VIEW: 'workflow.view',
  EDIT: 'workflow.edit',
  TRANSLATE: 'workflow.translate',
  PUBLISH: 'workflow.publish'
};

/** UHIS-3828: one row of the builder's workflow list. */
export interface IWorkflowSummary {
  key: string;
  name: string;
  /** The live version, shown as "v7". */
  version: number;
  /** True when there are unpublished changes. */
  hasDraft: boolean;
  /** The last draft save, or else the live version's publish. */
  updatedAt: string | null;
  updatedByName: string | null;
  formTypes: string[];
}

/** UHIS-3828: the builder's workflows (the server's workflow_catalog table, in its order), with version and last update. */
export const getWorkflowList = () => axios({ method: 'GET', url: '/spice-service/workflow-builder/workflows' });

/** The signed-in user's Workflow Builder permission keys. */
export const getWorkflowPermissions = () =>
  axios({ method: 'GET', url: '/spice-service/workflow-builder/permissions' });

const base = (key: string) => `/spice-service/workflow-builder/workflows/${encodeURIComponent(key)}`;

const lastCall: Record<string, Promise<unknown>> = {};

/**
 * Runs the calls that change one workflow's draft one after the other. An autosave still on its way when the user
 * presses Save draft would otherwise look to the server like someone else's change, and the second save gets a 409.
 */
const inTurn = <T>(key: string, call: () => Promise<T>): Promise<T> => {
  const before = lastCall[key];
  const result = before === undefined ? call() : before.then(call, call);
  lastCall[key] = result;
  const done = () => {
    if (lastCall[key] === result) {
      delete lastCall[key];
    }
  };
  result.then(done, done);
  return result;
};

export const getWorkflowDraft = (key: string) => axios({ method: 'GET', url: `${base(key)}/draft` });

export const discardWorkflowDraft = (key: string) =>
  inTurn(key, () => axios({ method: 'DELETE', url: `${base(key)}/draft` }));

export const publishWorkflow = (key: string, baseVersion: number) =>
  inTurn(key, () => axios({ method: 'POST', url: `${base(key)}/publish`, data: { baseVersion } }));

/**
 * UHIS-3821 / UHIS-3822: saves the display name and/or the age eligibility into the workflow's draft; a part not sent
 * keeps its working value. Phones see them only after Publish.
 */
export const saveWorkflowDetailsDraft = (
  key: string,
  details: { displayName?: IDisplayName; eligibility?: IEligibility },
  baseVersion: number
) => inTurn(key, () => axios({ method: 'PUT', url: `${base(key)}/details/draft`, data: { ...details, baseVersion } }));

export const getWorkflowVersions = (key: string) => axios({ method: 'GET', url: `${base(key)}/versions` });

export const restoreWorkflowVersion = (key: string, version: number) =>
  inTurn(key, () => axios({ method: 'POST', url: `${base(key)}/versions/${version}/restore` }));

/**
 * What each screen saw when it loaded a form: the workflow's live version and the form's draft hash. Saving sends them
 * back, so the server refuses the save if someone else published or changed the draft in between.
 */
const loaded: Record<string, { baseVersion: number; draftHash: string | null }> = {};
const loadedKey = (key: string, formType: string) => `${key}|${formType}`;

const remember = (key: string, draft: IWorkflowDraft) =>
  draft.forms.forEach((form) => {
    loaded[loadedKey(key, form.formType)] = { baseVersion: draft.liveVersion, draftHash: form.draftHash };
  });

/**
 * A form's working copy (its draft, or the live form), shaped like getClinicalForm's response. It waits for a save on
 * its way, so it never brings back the form from before that save.
 */
export const getWorkingForm = (key: string, formType: string) =>
  inTurn(key, async () => {
    const { data } = await getWorkflowDraft(key);
    const draft: IWorkflowDraft = data.entity;
    remember(key, draft);
    const form = draft.forms.find((f) => f.formType === formType);
    if (!form) {
      throw new Error(`${formType} is not a form of ${draft.name}`);
    }
    return { data: { entity: { formType, formInput: form.formInput } } };
  });

/** Saves one form into the workflow's draft; the live form and the phones are not changed until Publish. */
export const saveFormToDraft = (key: string, formType: string, formInput: string) =>
  inTurn(key, async () => {
    const seen = loaded[loadedKey(key, formType)] || { baseVersion: undefined, draftHash: null };
    const response = await axios({
      method: 'PUT',
      url: `${base(key)}/forms/${encodeURIComponent(formType)}/draft`,
      data: { formInput, baseVersion: seen.baseVersion, draftHash: seen.draftHash }
    });
    remember(key, response.data.entity);
    return response;
  });

/**
 * Reads a form: the workflow's working copy when a builder workflow key is given (WorkflowPage gives one only while the
 * builder is on and the workflow is in its list), else the live form as before.
 */
export const loadForm = (workflowKey: string | undefined, formType: string) =>
  workflowKey ? getWorkingForm(workflowKey, formType) : getClinicalForm(formType);

/** Saves a form: into the workflow's draft when a builder workflow key is given, else straight to the live form as before. */
export const saveForm = (workflowKey: string | undefined, formType: string, formInput: string) =>
  workflowKey ? saveFormToDraft(workflowKey, formType, formInput) : saveClinicalForm(formType, formInput);

/** UHIS-3823: DONE = has Bangla; MISSING = none (the app shows English); OUTDATED = the English changed after the Bangla was written. */
export type TranslationStatus = 'DONE' | 'MISSING' | 'OUTDATED';

/** UHIS-3823: one text of the workflow's working forms; `key` is formType|fieldId|kind[|option or line]. */
export interface ITranslationText {
  key: string;
  formType: string;
  fieldId: string;
  kind: string;
  where: string;
  type: string;
  en: string;
  bn: string;
  status: TranslationStatus;
  /** For an outdated text: the English the Bangla was written for. */
  translatedFrom: string | null;
  maxLength: number;
}

export interface IWorkflowTranslations {
  key: string;
  name: string;
  liveVersion: number;
  hasDraft: boolean;
  total: number;
  done: number;
  missing: number;
  outdated: number;
  /** Texts with a translation (done and outdated), whole percent. */
  coverage: number;
  rows: ITranslationText[];
  /** The language the texts are translated into, from the server's culture table. */
  languageCode?: string | null;
  languageName?: string;
}

export type ImportResult = 'NEW' | 'CHANGED' | 'UNCHANGED' | 'BLANK' | 'OUTDATED' | 'SKIPPED' | 'BLOCKED' | 'TOO_LONG';

export interface ITranslationImport {
  applied: boolean;
  /** Rows that would be applied (new and changed). */
  applicable: number;
  summary: Record<ImportResult, number>;
  /** Columns of the file that are not read, e.g. another language (PRD UC-05 rule 8). */
  ignoredColumns?: string[];
  /** Every row that is not unchanged. */
  rows: Array<{
    line: number;
    key: string;
    where: string | null;
    en: string | null;
    currentBn: string | null;
    fileBn: string;
    result: ImportResult;
    message: string | null;
  }>;
  draft: IWorkflowDraft | null;
}

/** UHIS-3823: every text with its Bangla and status, and the coverage. */
export const getWorkflowTranslations = (key: string) => axios({ method: 'GET', url: `${base(key)}/translations` });

/** UHIS-3823: saves Bangla texts and/or marks outdated texts reviewed, into the draft. */
export const saveWorkflowTranslations = (
  key: string,
  change: { items?: Array<{ key: string; bn: string }>; reviewed?: string[] },
  baseVersion: number
) => inTurn(key, () => axios({ method: 'PUT', url: `${base(key)}/translations`, data: { ...change, baseVersion } }));

/** UHIS-3823: the texts as an Excel file. */
export const exportWorkflowTranslations = (key: string) =>
  axios({ method: 'GET', url: `${base(key)}/translations/export`, responseType: 'blob' });

/** UHIS-3823: checks an uploaded translation file (apply = false) or applies it to the draft (apply = true). */
export const importWorkflowTranslations = (key: string, file: File, apply: boolean, baseVersion: number) => {
  const data = new FormData();
  data.append('file', file);
  return inTurn(key, () =>
    axios({
      method: 'POST',
      url: `${base(key)}/translations/import`,
      params: { apply, baseVersion },
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  );
};
