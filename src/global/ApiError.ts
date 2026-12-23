/** One problem in a Workflow Builder 422 (UHIS-3820): where it is and what to fix. */
export interface IApiProblem {
  path?: string;
  formType?: string;
  fieldId?: string;
  message: string;
}

/**
 * ApiError with additional properties i.e name and message
 * @type {module.ApiError}
 */
export default class ApiError extends Error {
  public statusCode: number | null = null;
  /** The server's error code, e.g. policy_violation or publish_blocked (Workflow Builder 422). */
  public code?: string;
  /** The server's list of problems (Workflow Builder 422), so each can be shown on its own line. */
  public errors?: IApiProblem[];
  constructor(error: any, statusCode: number | null = null) {
    super();
    this.name = error.name;
    this.message = error.message;
    this.statusCode = statusCode;
    if (typeof error?.code === 'string') {
      this.code = error.code;
    }
    if (Array.isArray(error?.errors)) {
      this.errors = error.errors.filter((p: any) => p && typeof p.message === 'string');
    }
    this.stack = Error().stack;
  }
}
