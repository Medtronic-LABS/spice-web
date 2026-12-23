import { useCallback, useEffect, useRef, useState } from 'react';

import { PROTECTED_ROUTES } from '../../constants/route';
import {
  discardWorkflowDraft,
  getWorkflowDraft,
  getWorkflowVersions,
  IPolicyProblem,
  IWorkflowDraft,
  IWorkflowVersion,
  publishWorkflow,
  restoreWorkflowVersion,
  WORKFLOW_KEYS
} from '../../services/workflowVersionsAPI';
import toastCenter from '../../utils/toastCenter';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import { useSaveAllDrafts } from './DraftSaver';
import HistoryDrawer, { ClockIcon } from './HistoryDrawer';
import VersionHistory from './VersionHistory';
import { builderErrorText } from './builderErrors';

interface IProps {
  workflowKey: string;
  /** Changes after anything was saved into the draft, so the bar reads the draft again. */
  refreshKey: number;
  /** Called after publish, discard or restore, so the page reads its forms again. */
  onChanged: () => void;
  /** The user's Workflow Builder keys (UHIS-3824); Publish and Discard need workflow.publish, Restore workflow.edit. */
  permissions?: string[];
  /** Called each time the draft is read, e.g. so the page can show the live display name. */
  onLoaded?: (draft: IWorkflowDraft) => void;
  /** Edit details: opens step 1. */
  onEditDetails?: () => void;
  /** The app's own tile name, said in the publish bar while no display name is set. */
  appName?: string;
}

/**
 * PRD V1 UC-06: where a publish problem can be fixed. A translation goes to step 3, a question opens on step 2, a
 * form-wide problem opens its form on step 2, and the display name or eligibility go to step 1.
 */
export const problemLink = (workflowKey: string, problem: IPolicyProblem): string => {
  const at = (route: string) => route.replace(':workflow', encodeURIComponent(workflowKey));
  if (problem.path?.includes('|')) {
    return at(PROTECTED_ROUTES.workflowTranslations);
  }
  if (problem.formType && problem.fieldId) {
    return `${at(PROTECTED_ROUTES.workflowQuestions)}?form=${encodeURIComponent(problem.formType)}&edit=${encodeURIComponent(problem.fieldId)}`;
  }
  if (problem.formType) {
    return `${at(PROTECTED_ROUTES.workflowQuestions)}?form=${encodeURIComponent(problem.formType)}`;
  }
  return at(PROTECTED_ROUTES.workflowPage);
};

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : '');

/** The server's message; for a 422 (UHIS-3820) each problem on its own line (see builderErrors). */
const errorText = (e: unknown) => builderErrorText(e, 'Something went wrong');

/**
 * UHIS-3830 (W2) for UHIS-3819 (B1), laid out as PRD V1 UC-06: the workflow's live version and draft, with Edit
 * details, History, Save draft and Publish (and Discard draft). Changes autosave; Save draft saves what is pending at
 * once. Publish first lists the problems to fix, each linking to its place, or asks for confirmation with the change
 * list and translation warnings. History opens as a drawer, newest version first; an older one can be restored into
 * a draft, which is then published.
 */
const VersionBar = ({
  workflowKey,
  refreshKey,
  onChanged,
  permissions = [],
  onLoaded,
  onEditDetails,
  appName
}: IProps): React.ReactElement => {
  const canPublish = permissions.includes(WORKFLOW_KEYS.PUBLISH);
  const canRestore = permissions.includes(WORKFLOW_KEYS.EDIT);
  const canSave = canRestore || permissions.includes(WORKFLOW_KEYS.TRANSLATE);
  const navigate = useHistory();
  const saveAllDrafts = useSaveAllDrafts();
  const [draft, setDraft] = useState<IWorkflowDraft | undefined>();
  const [confirm, setConfirm] = useState<'publish' | 'discard' | undefined>();
  const [history, setHistory] = useState<IWorkflowVersion[] | undefined>();
  const [busy, setBusy] = useState(false);
  const loadedRef = useRef(onLoaded);
  loadedRef.current = onLoaded;

  const load = useCallback(
    () =>
      getWorkflowDraft(workflowKey)
        .then(({ data }) => {
          setDraft(data.entity);
          loadedRef.current?.(data.entity);
          return data.entity as IWorkflowDraft;
        })
        .catch((e) => {
          toastCenter.error('Version not loaded', errorText(e));
          return undefined;
        }),
    [workflowKey]
  );

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const loadHistory = () =>
    getWorkflowVersions(workflowKey)
      .then(({ data }) => setHistory(data.entityList || []))
      .catch((e) => toastCenter.error('History not loaded', errorText(e)));

  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      toastCenter.success('Done', done);
      setConfirm(undefined);
      await load();
      if (history) {
        await loadHistory();
      }
      onChanged();
    } catch (e) {
      toastCenter.error('Not done', errorText(e));
    } finally {
      setBusy(false);
    }
  };

  /** Save draft: saves every pending change now, then shows "Draft saved." */
  const saveDraft = async () => {
    setBusy(true);
    try {
      await saveAllDrafts();
      await load();
      onChanged();
      toastCenter.success('Draft saved.', 'Publish the workflow to send it to the phones.');
    } catch (e) {
      toastCenter.error('Draft not saved', errorText(e));
    } finally {
      setBusy(false);
    }
  };

  /** Publish: saves what is pending, then shows the problems to fix or the confirmation bar. */
  const startPublish = async () => {
    setBusy(true);
    try {
      await saveAllDrafts();
      const latest = await load();
      if ((latest?.problems || []).length > 0) {
        setConfirm(undefined);
        toastCenter.error('Not published', 'Fix the problems listed above the steps first.');
      } else if (latest?.hasDraft) {
        setConfirm('publish');
      }
    } catch (e) {
      toastCenter.error('Draft not saved', errorText(e));
    } finally {
      setBusy(false);
    }
  };

  if (!draft) {
    return <div className='text-muted small mb-2'>Loading version…</div>;
  }
  const newName = draft.displayName?.en || '';
  // the tile name health workers will see after publishing: the new display name, else the live one, else the app's
  const shownName = newName || draft.liveDisplayName?.en || appName || '';

  return (
    <div className='border rounded p-2 mb-3' data-testid='version-bar'>
      <div className='d-flex align-items-center gap-2 flex-wrap'>
        <span className='badge bg-success' data-testid='live-version'>
          Live v{draft.liveVersion}
        </span>
        {draft.hasDraft ? (
          <span className='badge bg-warning text-dark' data-testid='draft-badge'>
            Draft v{draft.draftVersion}
          </span>
        ) : (
          <span className='text-muted small'>No unpublished changes</span>
        )}
        {draft.hasDraft && draft.updatedByName && (
          <span className='text-muted small'>
            last saved by {draft.updatedByName} · {when(draft.updatedAt)}
          </span>
        )}
        <span className='flex-grow-1' />
        {onEditDetails && (
          <button
            type='button'
            className='btn btn-sm btn-outline-secondary'
            onClick={onEditDetails}
            data-testid='edit-details'
          >
            Edit details
          </button>
        )}
        <button
          type='button'
          className='btn btn-sm btn-outline-secondary'
          onClick={() => loadHistory()}
          data-testid='history-toggle'
        >
          <span className='d-inline-flex align-items-center gap-1'>
            <ClockIcon />
            History
          </span>
        </button>
        {canSave && (
          <button
            type='button'
            className='btn btn-sm btn-outline-primary'
            disabled={busy}
            onClick={saveDraft}
            data-testid='save-draft'
          >
            Save draft
          </button>
        )}
        {draft.hasDraft && canPublish && (
          <button
            type='button'
            className='btn btn-sm btn-outline-danger'
            disabled={busy}
            onClick={() => setConfirm('discard')}
            data-testid='discard'
          >
            Discard draft
          </button>
        )}
        {/* UHIS-3849: Publish is always in the header; with nothing to publish it is greyed out */}
        {canPublish && (
          <button
            type='button'
            className='btn btn-sm btn-primary'
            disabled={busy || !draft.hasDraft}
            title={draft.hasDraft ? undefined : 'There are no changes to publish'}
            onClick={startPublish}
            data-testid='publish'
          >
            Publish
          </button>
        )}
      </div>

      {draft.hasDraft && (draft.problems || []).length > 0 && (
        <div className='alert alert-danger mt-2 mb-0 py-2' data-testid='draft-problems'>
          <strong>Fix these before publishing:</strong>
          <ul className='small mb-0'>
            {draft.problems.map((p) => {
              const to = problemLink(workflowKey, p);
              return (
                <li key={p.path + p.message}>
                  <a
                    href={to}
                    data-testid='problem-link'
                    onClick={(e) => {
                      e.preventDefault();
                      navigate.push(to);
                    }}
                  >
                    {p.message}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {draft.hasDraft && !confirm && draft.changes.length > 0 && (
        <ul className='small mb-0 mt-2' data-testid='draft-changes'>
          {draft.changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}

      {confirm === 'publish' && (
        <div className='alert alert-primary mt-2 mb-0' data-testid='publish-confirm'>
          <strong>Publish v{draft.draftVersion}?</strong>{' '}
          {draft.displayNameEditable && shownName ? (
            <span data-testid='publish-name'>Health workers will start seeing &ldquo;{shownName}&rdquo;.</span>
          ) : (
            'Health workers will get it on their next sync.'
          )}
          <ul className='small my-2'>
            {draft.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {(draft.warnings || []).map((w) => (
            <div key={w} className='small text-warning-emphasis mb-1' data-testid='publish-warning'>
              ⚠ {w}
            </div>
          ))}
          <button
            type='button'
            className='btn btn-sm btn-primary me-2'
            disabled={busy || (draft.problems || []).length > 0}
            data-testid='publish-confirm-button'
            onClick={() =>
              run(
                () => publishWorkflow(workflowKey, draft.liveVersion),
                `Published v${draft.draftVersion}. Health workers will see it on their next sync.`
              )
            }
          >
            Publish v{draft.draftVersion}
          </button>
          <button type='button' className='btn btn-sm btn-link' onClick={() => setConfirm(undefined)}>
            Cancel
          </button>
        </div>
      )}

      {confirm === 'discard' && (
        <div className='alert alert-warning mt-2 mb-0' data-testid='discard-confirm'>
          Throw away every unpublished change? The live version v{draft.liveVersion} stays as it is.
          <div className='mt-2'>
            <button
              type='button'
              className='btn btn-sm btn-danger me-2'
              disabled={busy}
              onClick={() => run(() => discardWorkflowDraft(workflowKey), 'Draft discarded.')}
            >
              Discard draft
            </button>
            <button type='button' className='btn btn-sm btn-link' onClick={() => setConfirm(undefined)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {history && (
        <HistoryDrawer onClose={() => setHistory(undefined)}>
          <VersionHistory
            versions={history}
            renderAction={(v) =>
              v.status !== 'PUBLISHED' &&
              !draft.hasDraft &&
              canRestore && (
                <button
                  type='button'
                  className='btn btn-sm btn-outline-secondary'
                  disabled={busy}
                  onClick={() =>
                    run(
                      () => restoreWorkflowVersion(workflowKey, v.version),
                      `v${v.version} restored into a draft. Publish it to make it live.`
                    )
                  }
                >
                  Restore
                </button>
              )
            }
          />
        </HistoryDrawer>
      )}
    </div>
  );
};

export default VersionBar;
