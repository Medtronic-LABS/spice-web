import axios from 'axios';

export interface ICondition {
  moduleType?: string;
  gender?: string | null;
  minAge?: number | null;
  maxAge?: number | null;
  subModule?: string | null;
  [key: string]: unknown;
}

export interface IClinicalWorkflow {
  id: number;
  name: string;
  workflowName: string;
  active: boolean;
  appTypes?: string[];
  conditions?: ICondition[] | null;
}

// The id list is "all but these", so [0] means every clinical workflow.
export const getAllWorkflows = () =>
  axios({ method: 'POST', url: '/admin-service/clinical-workflow/get-all-workflows', data: [0] });

export const putConditions = (id: number, conditions: ICondition[]) =>
  axios({ method: 'PUT', url: '/admin-service/clinical-workflow/update', data: { id, conditions } });

/** UHIS-3410: editable visit-gap rules of a workflow (a block in its manifest). */
export interface IWorkflowRules {
  workflow: string;
  /** What is stored; a rule that is missing here is in force at its default. */
  rules: Record<string, any>;
  defaults: Record<string, any>;
}

export const getWorkflowRules = () => axios({ method: 'GET', url: '/spice-service/workflow-rules' });

export const putWorkflowRules = (workflow: string, rules: Record<string, any>) =>
  axios({ method: 'PUT', url: `/spice-service/workflow-rules/${encodeURIComponent(workflow)}`, data: { rules } });
