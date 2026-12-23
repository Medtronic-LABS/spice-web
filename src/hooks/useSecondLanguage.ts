import { useEffect, useState } from 'react';

import { fetchCultureList } from '../services/healthFacilityAPI';

export interface ICultureRow {
  id?: number;
  code?: string;
  name?: string;
}

export interface ISecondLanguage {
  code: string;
  name: string;
}

export const ENGLISH = 'en';

/** Label for the second language's boxes before it is known, or when the server has none. */
export const NO_LANGUAGE_NAME = 'Translation';

/**
 * The language texts are translated into: the active culture with the lowest id that is not English, the same rule
 * the server's Workflow Builder uses. Undefined when the server has no culture besides English.
 */
export const secondLanguageOf = (cultures: ICultureRow[] | undefined): ISecondLanguage | undefined => {
  const second = (cultures || [])
    .filter((c) => c?.code && c.code !== ENGLISH)
    .sort((a, b) => (a.id ?? Number.MAX_SAFE_INTEGER) - (b.id ?? Number.MAX_SAFE_INTEGER))[0];
  return second?.code ? { code: second.code, name: second.name || second.code } : undefined;
};

let cultures: Promise<ICultureRow[]> | undefined;

/** The server's cultures, read once per page load; a failed read is tried again next time. */
export const loadCultures = (): Promise<ICultureRow[]> => {
  cultures ??= fetchCultureList()
    .then(({ data }) => (data?.entity || []) as ICultureRow[])
    .catch(() => {
      cultures = undefined;
      return [];
    });
  return cultures;
};

/** For tests: forget the cultures read so far. */
export const resetCultures = () => {
  cultures = undefined;
};

/** The server's second language from its culture table; undefined while loading or when there is none. */
const useSecondLanguage = (): ISecondLanguage | undefined => {
  const [language, setLanguage] = useState<ISecondLanguage | undefined>();
  useEffect(() => {
    let live = true;
    loadCultures().then((list) => live && setLanguage(secondLanguageOf(list)));
    return () => {
      live = false;
    };
  }, []);
  return language;
};

export default useSecondLanguage;
