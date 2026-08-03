import { FormApi } from 'final-form';
import { useEffect, useRef } from 'react';

export interface IWithId {
  id: number | string;
}

const buildIdSet = (list?: Array<{ id?: number | string } | null | undefined>): Set<number> =>
  new Set(
    (list || [])
      .map(item => Number(item?.id))
      .filter(id => Number.isFinite(id))
  );

const clearFieldValue = (value: unknown, fieldName: string, form: FormApi<any>) => {
  if (Array.isArray(value)) {
    if (value.length) {
      form.change(fieldName, []);
    }
    return;
  }
  if (value) {
    form.change(fieldName, undefined);
  }
};

interface IUseSyncSelectionParams<T extends IWithId> {
  loading: boolean;
  list?: Array<{ id?: number | string } | null | undefined>;
  selected: T | T[] | undefined;
  fieldName: string;
  form: FormApi<any>;
  shouldClear?: boolean;
  multiOnly?: boolean;
}

/**
 * Keeps a form field in sync with its fetched option list:
 * clears when no data is expected, and prunes invalid selections after fetch completes.
 */
const useSyncSelection = <T extends IWithId>({
  loading,
  list,
  selected,
  fieldName,
  form,
  shouldClear = false,
  multiOnly = false
}: IUseSyncSelectionParams<T>): void => {
  const prevLoadingRef = useRef(loading);

  useEffect(() => {
    const fetchJustCompleted = prevLoadingRef.current && !loading;
    prevLoadingRef.current = loading;

    if (!loading && !list?.length && shouldClear) {
      clearFieldValue(selected, fieldName, form);
      return;
    }

    if (!fetchJustCompleted) {
      return;
    }

    if (multiOnly && !Array.isArray(selected)) {
      return;
    }

    const idSet = buildIdSet(list);

    if (Array.isArray(selected)) {
      const valid = selected.filter(item => idSet.has(Number(item?.id)));
      if (valid.length !== selected.length) {
        form.change(fieldName, valid);
      }
      return;
    }

    if (selected && !idSet.has(Number(selected.id))) {
      form.change(fieldName, undefined);
    }
  }, [loading, list, selected, shouldClear, multiOnly, fieldName, form]);
};

export default useSyncSelection;
