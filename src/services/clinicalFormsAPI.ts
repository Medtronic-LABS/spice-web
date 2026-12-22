import axios from 'axios';

export interface IClinicalForm {
  id: number;
  formType: string;
  workflowName: string | null;
  fieldCount: number | null;
  /** Whether the form's workflow is switched on; null for a form with no workflow (registration). */
  workflowActive?: boolean | null;
  /** Role codes that get the workflow's tile (from its manifest); empty when it has none. */
  tileRoles?: string[];
  /** When an admin last saved the form (ISO 8601); null until one has. */
  lastEditedAt?: string | null;
  /** The form JSON ({"formLayout": [...]}); only present when one form is read. */
  formInput?: string;
}

export const getClinicalForms = () => axios({ method: 'GET', url: '/spice-service/clinical-forms' });

/** The Workflows screen's rows from the server (WorkflowCatalog): key, name, forms and what health workers see. */
export const getClinicalWorkflows = () => axios({ method: 'GET', url: '/spice-service/clinical-forms/workflows' });

export const getClinicalForm = (formType: string) =>
  axios({ method: 'GET', url: `/spice-service/clinical-forms/${encodeURIComponent(formType)}` });

export const saveClinicalForm = (formType: string, formInput: string) =>
  axios({ method: 'PUT', url: `/spice-service/clinical-forms/${encodeURIComponent(formType)}`, data: { formInput } });
