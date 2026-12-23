import { describeBand, effectiveRules, IBand } from '../workflowSettings/visitRules';
import { IWorkflowRules } from '../../services/workflowSettingsAPI';

/** The visit rules' values in force (stored, else the default) of every workflow manifest, by rule key. */
export type IRuleValues = Record<string, unknown>;

/**
 * PRD V1 UC-02 step 5, BR-14, AC-04: the rules of a workflow that stay in the app's code, in words. The texts are data:
 * each workflow's `appRules` in the server's workflow_catalog table, written there from the country's app code. `{key}` in
 * a text is the value in force of that visit rule (GET /workflow-rules), shown as days, e.g. `{postnatalWindowDays}` or
 * `{ancRevisitDays.highRisk}`; a text that is only `{childVisitSchedule}` (a list of age bands) lists the bands.
 */
const PLACEHOLDER = /\{([\w.]+)\}/g;

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

const valueAt = (values: IRuleValues, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (value, key) => (value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined),
      values
    );

/** Whether the workflow's rules show values that must be read from the server first. */
export const needsValues = (templates: string[]): boolean => templates.some((text) => /\{[\w.]+\}/.test(text));

/**
 * The rules in words with the values in force. Rules without values need none. Undefined when a value they show is not
 * known (not read yet, or no such rule on the server): no numbers are guessed.
 */
export const appRules = (templates: string[], values?: IRuleValues): string[] | undefined => {
  if (!needsValues(templates)) {
    return templates;
  }
  if (!values) {
    return undefined;
  }
  let missing = false;
  const out = templates.flatMap((text) => {
    const only = /^\{([\w.]+)\}$/.exec(text.trim());
    const list = only && valueAt(values, only[1]);
    if (Array.isArray(list)) {
      return (list as IBand[]).map(describeBand).filter(Boolean);
    }
    return [
      text.replaceAll(PLACEHOLDER, (placeholder, key: string) => {
        const value = valueAt(values, key);
        if (typeof value === 'number') {
          return days(value);
        }
        missing = true;
        return placeholder;
      })
    ];
  });
  return missing ? undefined : out;
};

/** The values in force of every workflow manifest from GET /workflow-rules; undefined when there are none. */
export const valuesOf = (list: IWorkflowRules[]): IRuleValues | undefined =>
  list.length
    ? list.reduce<IRuleValues>((all, w) => ({ ...all, ...effectiveRules(w.rules || {}, w.defaults || {}) }), {})
    : undefined;
