import { useCallback, useEffect, useRef, useState } from 'react';

import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import {
  exportWorkflowTranslations,
  getWorkflowTranslations,
  importWorkflowTranslations,
  ImportResult,
  ITranslationImport,
  ITranslationText,
  IWorkflowTranslations,
  saveWorkflowTranslations,
  TranslationStatus
} from '../../services/workflowVersionsAPI';
import { fileDownload } from '../../utils/commonUtils';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { AutosaveStatus, useAutosave } from './DraftSaver';
import { toastBuilderError } from './builderErrors';
import TranslationValue from './TranslationValue';

type Filter = 'all' | 'MISSING' | 'OUTDATED' | 'DONE';

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'MISSING', label: 'Missing' },
  { value: 'OUTDATED', label: 'Outdated' },
  { value: 'DONE', label: 'Done' }
];

export const STATUS_LABEL: Record<TranslationStatus, string> = {
  DONE: 'Done',
  MISSING: 'Missing',
  OUTDATED: 'Outdated'
};

const STATUS_CLASS: Record<TranslationStatus, string> = {
  DONE: 'text-success',
  MISSING: 'text-muted',
  OUTDATED: 'text-warning'
};

/** How each upload result is named in the check summary, in this order. */
export const RESULT_LABEL: Record<ImportResult, string> = {
  NEW: 'New',
  CHANGED: 'Changed',
  UNCHANGED: 'Unchanged',
  BLANK: 'Blank (kept as is)',
  OUTDATED: 'English changed since download',
  SKIPPED: 'Skipped',
  BLOCKED: 'Blocked (drops a {placeholder})',
  TOO_LONG: 'Too long'
};

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

interface IBuilderTranslationsProps {
  workflowKey: string;
  /** Called after translated texts or reviewed marks are saved into the draft. */
  onSaved?: () => void;
  /** False shows the texts read-only (no workflow.translate or workflow.edit); download still works. */
  canEdit?: boolean;
}

/**
 * Step 3 of a versioned workflow (UHIS-3823): every text of the working forms with its translation (into the server's
 * second language, named by the culture table) and status (Done, Missing,
 * Outdated), the coverage, inline edit, Mark reviewed for an outdated text whose translation is still right, and Excel
 * download and upload (checked first, then applied to the draft). Everything is saved into the draft; phones see it
 * only after Publish.
 */
const BuilderTranslations = ({
  workflowKey,
  onSaved,
  canEdit = true
}: IBuilderTranslationsProps): React.ReactElement => {
  const [data, setData] = useState<IWorkflowTranslations | undefined>();
  // the language the texts are translated into: its name comes from the server's culture table
  const language = data?.languageName || 'Translation';
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<{ key: string; value: string } | undefined>();
  const [busy, setBusy] = useState(false);
  const [upload, setUpload] = useState<{ file: File; check: ITranslationImport } | undefined>();
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(
    () =>
      getWorkflowTranslations(workflowKey)
        .then(({ data: response }) => setData(response.entity))
        .catch((e) =>
          toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORM_FETCH_ERROR))
        ),
    [workflowKey]
  );

  useEffect(() => {
    load();
  }, [load]);

  // PRD V1 UC-06: the translation being edited autosaves to the draft (not while it is too long)
  const editedRow = editing ? data?.rows.find((r) => r.key === editing.key) : undefined;
  const autosave = useAutosave(
    `translation:${workflowKey}:${editing?.key ?? ''}`,
    !!editing && !!editedRow && editing.value !== (editedRow.bn || ''),
    async () => {
      if (!editing || !data) {
        return;
      }
      await saveWorkflowTranslations(
        workflowKey,
        { items: [{ key: editing.key, bn: editing.value }] },
        data.liveVersion
      );
      onSaved?.();
      await load();
    },
    canEdit && !!editedRow,
    Array.from(editing?.value ?? '').length > (editedRow?.maxLength ?? Infinity)
      ? `${language} text: use ${editedRow?.maxLength} characters or fewer.`
      : '',
    editing
  );

  if (!data) {
    return <Loader />;
  }
  // PRD UC-05: filter by status, and search the place, English, translation or key
  const query = search.trim().toLowerCase();
  const shown = data.rows.filter(
    (r) =>
      (filter === 'all' || r.status === filter) &&
      (!query || [r.where, r.en, r.bn, r.key].some((text) => (text || '').toLowerCase().includes(query)))
  );

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await action();
      toastCenter.success(APPCONSTANTS.SUCCESS, success);
      onSaved?.();
      await load();
      return true;
    } catch (e) {
      toastBuilderError(e, APPCONSTANTS.CLINICAL_FORM_SAVE_ERROR);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (row: ITranslationText, value: string) => {
    const saved = await run(
      () => saveWorkflowTranslations(workflowKey, { items: [{ key: row.key, bn: value }] }, data.liveVersion),
      `${language} text saved to the draft.`
    );
    if (saved) {
      setEditing(undefined);
    }
  };

  const markReviewed = (row: ITranslationText) =>
    run(
      () => saveWorkflowTranslations(workflowKey, { reviewed: [row.key] }, data.liveVersion),
      'Marked reviewed in the draft.'
    );

  const download = async () => {
    try {
      const response = await exportWorkflowTranslations(workflowKey);
      await fileDownload(response.data, `${workflowKey}-translations`, XLSX, '.xlsx');
    } catch (e) {
      toastCenter.error(
        ...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, 'The translation file could not be downloaded.')
      );
    }
  };

  const check = async (file: File | undefined) => {
    if (fileInput.current) {
      fileInput.current.value = '';
    }
    if (!file) {
      return;
    }
    setBusy(true);
    try {
      const { data: response } = await importWorkflowTranslations(workflowKey, file, false, data.liveVersion);
      setUpload({ file, check: response.entity });
    } catch (e) {
      toastBuilderError(e, 'The file could not be read.', 'Upload rejected');
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    if (!upload) {
      return;
    }
    const applied = await run(
      () => importWorkflowTranslations(workflowKey, upload.file, true, data.liveVersion),
      `${upload.check.applicable} ${language} text${upload.check.applicable === 1 ? '' : 's'} applied to the draft.`
    );
    if (applied) {
      setUpload(undefined);
    }
  };

  return (
    <div data-testid='translations'>
      <p className='text-muted small mb-2' data-testid='translations-intro'>
        Translators work in Excel: download the file, fill in the language column, upload it. Every text has a permanent
        key, so renaming or moving a question never breaks a translation.
        {canEdit && ' Uploading only changes translations. It never adds or removes questions and never changes logic.'}
      </p>
      <div className='d-flex align-items-center gap-3 mb-2 flex-wrap'>
        <span data-testid='coverage-summary'>
          {language} {data.coverage}%: {data.done} done, {data.missing} missing, {data.outdated} outdated
        </span>
        <span className='flex-grow-1' />
        <input
          type='search'
          className='form-control form-control-sm w-auto'
          placeholder='Search texts'
          aria-label='Search translations'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type='button' className='btn btn-sm btn-outline-primary' onClick={download}>
          Download Excel
        </button>
        {canEdit && (
          <>
            <button
              type='button'
              className='btn btn-sm btn-outline-primary'
              disabled={busy}
              onClick={() => fileInput.current?.click()}
            >
              Upload Excel
            </button>
            <input
              ref={fileInput}
              type='file'
              accept='.xlsx'
              className='d-none'
              data-testid='translation-upload'
              onChange={(e) => check(e.target.files?.[0])}
            />
          </>
        )}
        <fieldset className='btn-group' aria-label='Filter'>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type='button'
              className={`btn btn-sm ${filter === f.value ? 'btn-primary' : 'btn-outline-secondary'}`}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </fieldset>
      </div>

      {upload && (
        <div className='border rounded p-3 mb-3' data-testid='upload-check'>
          <div className='fw-bold mb-2'>Check of {upload.file.name}</div>
          <ul className='mb-2' data-testid='upload-summary'>
            {(Object.keys(RESULT_LABEL) as ImportResult[])
              .filter((r) => upload.check.summary[r] > 0)
              .map((r) => (
                <li key={r}>
                  {RESULT_LABEL[r]}: {upload.check.summary[r]}
                </li>
              ))}
          </ul>
          {!!upload.check.ignoredColumns?.length && (
            <p className='text-muted small mb-2' data-testid='upload-ignored-columns'>
              Columns not read: {upload.check.ignoredColumns.join(', ')}. Only the {language} column is used.
            </p>
          )}
          {upload.check.rows.some((r) => r.result !== 'BLANK') && (
            <table className='table table-sm mb-2'>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Where</th>
                  <th>{language} now</th>
                  <th>{language} in the file</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {upload.check.rows
                  .filter((r) => r.result !== 'BLANK')
                  .map((r) => (
                    <tr key={`${r.line}-${r.key}`} data-testid='upload-row'>
                      <td>{r.line}</td>
                      <td>{r.where || r.key}</td>
                      <td>{r.currentBn}</td>
                      <td>{r.fileBn}</td>
                      <td>
                        {RESULT_LABEL[r.result]}
                        {r.message && <div className='text-muted small'>{r.message}</div>}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
          <div className='d-flex gap-2'>
            <button
              type='button'
              className='btn btn-sm btn-primary'
              disabled={busy || upload.check.applicable === 0}
              onClick={apply}
            >
              Apply {upload.check.applicable} change{upload.check.applicable === 1 ? '' : 's'} to the draft
            </button>
            <button type='button' className='btn btn-sm btn-link' disabled={busy} onClick={() => setUpload(undefined)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className='d-flex fw-bold border-bottom py-1 gap-3' data-testid='translations-header'>
        <span style={{ flex: 2 }}>Where</span>
        <span style={{ width: 110 }}>Type</span>
        <span style={{ flex: 2 }}>English</span>
        <span style={{ flex: 2 }}>{language}</span>
        <span style={{ width: 120 }}>Status</span>
      </div>
      {!shown.length && (
        <p className='text-muted mt-2' data-testid='translations-no-match'>
          No texts match.
        </p>
      )}
      {shown.map((row) => {
        const isEditing = editing?.key === row.key;
        const tooLong = isEditing && [...editing.value].length > row.maxLength;
        return (
          <div
            key={row.key}
            className='d-flex gap-3 py-2 border-bottom align-items-start'
            data-testid='translation-row'
          >
            <span style={{ flex: 2, minWidth: 0 }}>{row.where}</span>
            <span style={{ width: 110 }}>{row.type}</span>
            <span style={{ flex: 2 }}>
              {row.en}
              {row.status === 'OUTDATED' && row.translatedFrom && (
                <div className='text-muted small'>
                  {language} was written for: {row.translatedFrom}
                </div>
              )}
            </span>
            <span style={{ flex: 2 }}>
              {isEditing ? (
                <span className='d-flex flex-column gap-1'>
                  <span className='d-flex gap-1'>
                    <input
                      className={`form-control form-control-sm ${tooLong ? 'is-invalid' : ''}`}
                      aria-label={`${language} for ${row.en}`}
                      value={editing.value}
                      autoFocus
                      onChange={(e) => setEditing({ key: row.key, value: e.target.value })}
                      // PRD UC-05: leaving the field saves it (and updates the status); Save and Cancel do their own
                      onBlur={(e) => {
                        if (!(e.relatedTarget as HTMLElement | null)?.dataset?.translationAction) {
                          autosave.saveNow();
                        }
                      }}
                    />
                    <button
                      type='button'
                      className='btn btn-sm btn-primary'
                      data-translation-action='save'
                      disabled={busy || tooLong}
                      onClick={() => save(row, editing.value)}
                    >
                      Save
                    </button>
                    <button
                      type='button'
                      className='btn btn-sm btn-link'
                      data-translation-action='cancel'
                      disabled={busy}
                      onClick={() => setEditing(undefined)}
                    >
                      Cancel
                    </button>
                  </span>
                  {tooLong && <span className='text-danger small'>Use {row.maxLength} characters or fewer.</span>}
                  <AutosaveStatus {...autosave} />
                </span>
              ) : (
                <TranslationValue
                  value={row.bn}
                  canEdit={canEdit}
                  label={`Edit ${language} for ${row.en}`}
                  addText={`Add ${language}`}
                  onEdit={() => setEditing({ key: row.key, value: row.bn })}
                />
              )}
            </span>
            <span style={{ width: 120 }}>
              <span className={STATUS_CLASS[row.status]} data-testid='translation-status'>
                {STATUS_LABEL[row.status]}
              </span>
              {row.status === 'OUTDATED' && canEdit && (
                <button
                  type='button'
                  className='btn btn-link btn-sm p-0 d-block'
                  disabled={busy}
                  aria-label={`Mark reviewed: ${row.en}`}
                  onClick={() => markReviewed(row)}
                >
                  Mark reviewed
                </button>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default BuilderTranslations;
