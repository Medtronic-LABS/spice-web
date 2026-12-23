import { jsonCopy } from '../../../utils/jsonCopy';
// UHIS-3401 (P3-9): helpers for the condition editor.

/** Condition checks whose value is a number. */
export const THRESHOLD_KEYS = ['greaterThanOrEqual', 'lessThanOrEqual'] as const;

/** A threshold may be a number (as loaded) or the text typed in the editor; 0 and decimals are valid. */
export const isValidThreshold = (value: any): boolean =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)));

/** The condition list validates every key; numbers (0 included) and booleans (false included) are values. */
export const isConditionValuePresent = (value: any): boolean => {
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'boolean') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return value !== undefined && value !== null && String(value).trim() !== '';
};

// Conditions as loaded, per field id: a threshold the admin did not touch is saved exactly as it was
// (some bundled forms store thresholds as text such as "2"; the app reads both).
let originalConditions: { [fieldId: string]: any[] } = {};

/** Remember the loaded conditions of every field; call when a form is loaded into the builder. */
export const rememberOriginalConditions = (views: any[]) => {
  originalConditions = {};
  (views || []).forEach((view) => {
    if (view?.id && Array.isArray(view.condition)) {
      originalConditions[view.id] = jsonCopy(view.condition);
    }
  });
};

/** Turn threshold text the admin typed into numbers before a field is saved. Everything else is left as it is. */
export const normalizeConditions = (json: any) => {
  if (!json || !Array.isArray(json.condition)) {
    return json;
  }
  const before = originalConditions[json.id] || [];
  json.condition = json.condition.map((condition: any, index: number) => {
    if (!condition) {
      return condition;
    }
    const next = { ...condition };
    THRESHOLD_KEYS.forEach((key) => {
      const untouched = before[index] && before[index][key] === next[key];
      if (typeof next[key] === 'string' && !untouched && isValidThreshold(next[key])) {
        next[key] = Number(next[key]);
      }
    });
    return next;
  });
  return json;
};
