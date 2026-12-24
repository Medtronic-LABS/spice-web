import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { builderErrorText } from './builderErrors';
import styles from './WorkflowBuilder.module.scss';

/**
 * PRD V1 UC-06: "Every change autosaves to the draft. Save draft forces a save and shows 'Draft saved.'"
 * Each builder section (display name, eligibility, question name, a translation) registers what it has not saved yet;
 * it saves on its own shortly after the user stops typing, and the header's Save draft saves everything at once.
 */
type Flush = () => Promise<void>;

interface IDraftSaver {
  register: (id: string, flush: Flush | undefined) => void;
  /** Saves every section's pending change now; one that fails does not stop the others. Rejects with the first failure. */
  saveAll: () => Promise<void>;
}

const DraftSaverContext = createContext<IDraftSaver | undefined>(undefined);

export const DraftSaverProvider = ({ children }: { children: ReactNode }): React.ReactElement => {
  const pending = useRef(new Map<string, Flush>());
  const register = useCallback((id: string, flush: Flush | undefined) => {
    if (flush) {
      pending.current.set(id, flush);
    } else {
      pending.current.delete(id);
    }
  }, []);
  const saveAll = useCallback(async () => {
    const failures: unknown[] = [];
    for (const flush of Array.from(pending.current.values())) {
      await flush().catch((e) => failures.push(e));
    }
    if (failures.length) {
      throw failures[0];
    }
  }, []);
  const value = useMemo(() => ({ register, saveAll }), [register, saveAll]);
  return <DraftSaverContext.Provider value={value}>{children}</DraftSaverContext.Provider>;
};

/** Save draft for the header: saves every pending change; a no-op outside the builder. */
export const useSaveAllDrafts = (): (() => Promise<void>) => {
  const saver = useContext(DraftSaverContext);
  return useCallback(() => (saver ? saver.saveAll() : Promise.resolve()), [saver]);
};

export type AutosaveState = 'idle' | 'saving' | 'saved' | 'error';

/** What Save draft runs for a section: refuse with the reason, save its change, or nothing (no change to save). */
const pendingSave = (refuse: string, active: boolean, flush: Flush): Flush | undefined => {
  if (refuse) {
    return () => Promise.reject(new Error(refuse));
  }
  return active ? flush : undefined;
};

/** How long after the last change a section saves on its own. */
export const AUTOSAVE_DELAY_MS = 1500;

/**
 * Saves `save` into the draft AUTOSAVE_DELAY_MS after the last change while `changed` is true, and lets the header's
 * Save draft save it at once. A failed autosave shows on the section (`error`) instead of a toast while typing.
 * `blocked` says why the change cannot be saved as it is (the server would refuse it, e.g. a display name over 40
 * characters): it is not autosaved, and Save draft fails with that reason instead of saying "Draft saved." (UHIS-3852).
 * `content` is what the section would save: the timer restarts only when it changes, so a save the server refused is
 * not sent again on its own (every render makes a new `save`, and a failed save renders), only after the next edit or
 * on Save draft. Without it, a new `save` restarts the timer as before.
 */
export const useAutosave = (
  id: string,
  changed: boolean,
  save: () => Promise<unknown>,
  enabled = true,
  blocked = '',
  content?: unknown
): { state: AutosaveState; error: string; saveNow: () => void } => {
  const saver = useContext(DraftSaverContext);
  const [state, setState] = useState<AutosaveState>('idle');
  const [error, setError] = useState('');
  const saveRef = useRef(save);
  saveRef.current = save;
  const saving = useRef(0);
  const edit = content === undefined ? save : JSON.stringify(content);
  const editRef = useRef(edit);
  editRef.current = edit;
  // what the server last refused: not autosaved again until it changes
  const refused = useRef<unknown>(undefined);

  const flush = useCallback(async () => {
    setState('saving');
    saving.current++;
    const sent = editRef.current;
    try {
      await saveRef.current();
      refused.current = undefined;
      setState('saved');
      setError('');
    } catch (e: any) {
      refused.current = sent;
      setState('error');
      setError(builderErrorText(e, 'Not saved'));
      throw e;
    } finally {
      saving.current--;
    }
  }, []);

  const active = enabled && changed && !blocked;
  const refuse = enabled && changed ? blocked : '';
  useEffect(() => {
    if (!saver) {
      return;
    }
    saver.register(id, pendingSave(refuse, active, flush));
    return () => saver.register(id, undefined);
  }, [saver, id, active, refuse, flush]);

  useEffect(() => {
    if (!saver || !active || edit === refused.current) {
      return;
    }
    const timer = setTimeout(() => {
      // a save slower than the delay is not sent twice; when it ends, its new state starts the timer again if the user
      // typed more in the meantime
      if (!saving.current) {
        flush().catch(() => undefined);
      }
    }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // `edit` changes with every keystroke: the timer restarts on each change, so it fires after the last one; it also
    // restarts when a save ends (`state`), for what was typed during it
  }, [saver, active, flush, edit, state]);

  // saves at once (e.g. when the user leaves the field) instead of waiting for the timer
  const saveNow = useCallback(() => {
    if (saver && active && !saving.current) {
      flush().catch(() => undefined);
    }
  }, [saver, active, flush]);

  return { state, error, saveNow };
};

/** The small status text a section shows next to its fields. */
export const AutosaveStatus = ({
  state,
  error
}: {
  state: AutosaveState;
  error: string;
}): React.ReactElement | null => {
  switch (state) {
    case 'saving':
      return (
        <span className='fs-0dot75 charcoal-grey-text' data-testid='autosave-status'>
          Saving…
        </span>
      );
    case 'saved':
      return (
        <span className='fs-0dot75 charcoal-grey-text' data-testid='autosave-status'>
          Saved to draft
        </span>
      );
    case 'error':
      return (
        <span className={`text-danger fs-0dot75 ${styles.autosaveError}`} data-testid='autosave-status'>
          Not saved: {error}
        </span>
      );
    default:
      return null;
  }
};
