/**
 * A deep copy of JSON data, by JSON's rules (keys holding undefined are left out). structuredClone would keep those
 * keys, and it is missing in the tests' jsdom environment, so the JSON round trip stays on purpose.
 */
export const jsonCopy = <T>(value: T): T => JSON.parse(JSON.stringify(value)); // NOSONAR: see above

/** A value shown as text: strings, numbers and booleans as they are; anything else (missing, an object) as ''. */
export const asText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : '';
