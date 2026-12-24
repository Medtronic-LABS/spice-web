import { useCallback, useEffect, useRef, useState } from 'react';

import DownloadIcon from '../../assets/images/download.svg';
import UploadIcon from '../../assets/images/upload_blue.svg';
import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import TextInput from '../../components/formFields/TextInput';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import Tabs from '../../components/tabs/Tabs';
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
import { fileDownload, plural } from '../../utils/commonUtils';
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
  MISSING: 'charcoal-grey-text',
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

/** One row of an upload's check. */
type IUploadRow = ITranslationImport['rows'][number];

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
 * UHIS-4043: a DetailCard with the app's search, Download and Upload buttons and tabs, the texts in CustomTable, and the
 * upload check in ModalForm, like the Region page.
 */
/** Cell renderers for the texts and upload-check tables, at module scope so they are not rebuilt inside the page on
 * every render (SonarQube S6478). CustomTable calls a cellFormatter, so these are plain functions, not components. */
const whereCell = (row: ITranslationText) => <span data-testid='translation-row'>{row.where}</span>;

const englishCell = (language: string) => (row: ITranslationText) => (
  <>
    {row.en}
    {row.status === 'OUTDATED' && row.translatedFrom && (
      <div className='fs-0dot75 charcoal-grey-text'>
        {language} was written for: {row.translatedFrom}
      </div>
    )}
  </>
);

const statusCell =
  (canEdit: boolean, busy: boolean, markReviewed: (row: ITranslationText) => void) => (row: ITranslationText) => (
    <>
      <span className={STATUS_CLASS[row.status]} data-testid='translation-status'>
        {STATUS_LABEL[row.status]}
      </span>
      {row.status === 'OUTDATED' && canEdit && (
        <button
          type='button'
          className='btn btn-link p-0 d-block'
          disabled={busy}
          aria-label={`Mark reviewed: ${row.en}`}
          onClick={() => markReviewed(row)}
        >
          Mark reviewed
        </button>
      )}
    </>
  );

const uploadWhereCell = (r: IUploadRow) => <span data-testid='upload-row'>{r.where || r.key}</span>;

const uploadResultCell = (r: IUploadRow) => (
  <>
    {RESULT_LABEL[r.result]}
    {r.message && <div className='fs-0dot75 charcoal-grey-text'>{r.message}</div>}
  </>
);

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
    return <Loader isFullScreen={false} />;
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

  /** The translation cell: the text (or Add), or the inline editor of the text being edited. */
  const translationCell = (row: ITranslationText) => {
    if (editing?.key !== row.key) {
      return (
        <TranslationValue
          value={row.bn}
          canEdit={canEdit}
          label={`Edit ${language} for ${row.en}`}
          addText={`Add ${language}`}
          onEdit={() => setEditing({ key: row.key, value: row.bn })}
        />
      );
    }
    const tooLong = [...editing.value].length > row.maxLength;
    return (
      <div className='d-flex flex-column gap-0dot25'>
        <TextInput
          name={`translation-${row.key}`}
          isShowLabel={false}
          value={editing.value}
          autoFocus
          error={tooLong ? `Use ${row.maxLength} characters or fewer.` : ''}
          onChange={(e) => setEditing({ key: row.key, value: e.target.value })}
          // PRD UC-05: leaving the field saves it (and updates the status); Save and Cancel do their own
          onBlur={(e) => {
            if (!(e.relatedTarget as HTMLElement | null)?.dataset?.translationAction) {
              autosave.saveNow();
            }
          }}
        />
        <div className='d-flex gap-0dot5'>
          <button
            type='button'
            className='btn primary-btn'
            data-translation-action='save'
            disabled={busy || tooLong}
            onClick={() => save(row, editing.value)}
          >
            Save
          </button>
          <button
            type='button'
            className='btn secondary-btn'
            data-translation-action='cancel'
            disabled={busy}
            onClick={() => setEditing(undefined)}
          >
            Cancel
          </button>
        </div>
        <AutosaveStatus {...autosave} />
      </div>
    );
  };

  return (
    <div data-testid='translations'>
      <DetailCard
        header='Translations'
        isSearch={true}
        searchPlaceholder='Search texts'
        onSearch={setSearch}
        buttonIcon={DownloadIcon}
        buttonLabel='Download Excel'
        onButtonClick={download}
        customLabel={canEdit ? 'Upload Excel' : undefined}
        customButtonIcon={UploadIcon}
        customButtonDisabled={busy}
        onCustomClick={() => fileInput.current?.click()}
      >
        <>
          {canEdit && (
            <input
              ref={fileInput}
              type='file'
              accept='.xlsx'
              className='d-none'
              data-testid='translation-upload'
              onChange={(e) => check(e.target.files?.[0])}
            />
          )}
          <p className='px-1dot25 pt-0dot75 mb-0dot5 fs-0dot875 charcoal-grey-text' data-testid='translations-intro'>
            Translators work in Excel: download the file, fill in the language column, upload it. Every text has a
            permanent key, so renaming or moving a question never breaks a translation.
            {canEdit &&
              ' Uploading only changes translations. It never adds or removes questions and never changes logic.'}
          </p>
          <p className='px-1dot25 mb-0dot5 primary-title' data-testid='coverage-summary'>
            {language} {data.coverage}%: {data.done} done, {data.missing} missing, {data.outdated} outdated
          </p>
          <Tabs
            tabs={FILTERS.map((f) => ({ key: f.value, label: f.label }))}
            active={filter}
            onChange={setFilter}
            ariaLabel='Filter'
          />
          <CustomTable
            rowData={shown}
            rowIdKey='key'
            columnsDef={[
              {
                id: 1,
                name: 'where',
                label: 'Where',
                width: '22%',
                cellFormatter: whereCell
              },
              { id: 2, name: 'type', label: 'Type', width: '10%' },
              {
                id: 3,
                name: 'en',
                label: 'English',
                width: '24%',
                cellFormatter: englishCell(language)
              },
              {
                id: 4,
                name: 'bn',
                label: language,
                width: '30%',
                cellFormatter: translationCell
              },
              {
                id: 5,
                name: 'status',
                label: 'Status',
                width: '14%',
                cellFormatter: statusCell(canEdit, busy, markReviewed)
              }
            ]}
            isEdit={false}
            isDelete={false}
            noDataText='No texts match.'
          />
        </>
      </DetailCard>

      <ModalForm
        show={!!upload}
        title={upload ? `Check of ${upload.file.name}` : ''}
        cancelText='Cancel'
        submitText={upload ? `Apply ${plural(upload.check.applicable, 'change')} to the draft` : ''}
        submitDisabled={busy || !upload || upload.check.applicable === 0}
        size='modal-xl'
        handleCancel={() => setUpload(undefined)}
        handleFormSubmit={apply}
      >
        {upload ? (
          <div data-testid='upload-check'>
            <ul className='mb-0dot5' data-testid='upload-summary'>
              {(Object.keys(RESULT_LABEL) as ImportResult[])
                .filter((r) => upload.check.summary[r] > 0)
                .map((r) => (
                  <li key={r}>
                    {RESULT_LABEL[r]}: {upload.check.summary[r]}
                  </li>
                ))}
            </ul>
            {!!upload.check.ignoredColumns?.length && (
              <p className='fs-0dot875 charcoal-grey-text mb-0dot5' data-testid='upload-ignored-columns'>
                Columns not read: {upload.check.ignoredColumns.join(', ')}. Only the {language} column is used.
              </p>
            )}
            {upload.check.rows.some((r) => r.result !== 'BLANK') && (
              <CustomTable
                rowData={upload.check.rows.filter((r) => r.result !== 'BLANK')}
                columnsDef={[
                  { id: 1, name: 'line', label: 'Row', width: '8%' },
                  {
                    id: 2,
                    name: 'where',
                    label: 'Where',
                    width: '24%',
                    cellFormatter: uploadWhereCell
                  },
                  { id: 3, name: 'currentBn', label: `${language} now`, width: '22%' },
                  { id: 4, name: 'fileBn', label: `${language} in the file`, width: '22%' },
                  {
                    id: 5,
                    name: 'result',
                    label: 'Result',
                    cellFormatter: uploadResultCell
                  }
                ]}
                isEdit={false}
                isDelete={false}
              />
            )}
          </div>
        ) : undefined}
      </ModalForm>
    </div>
  );
};

export default BuilderTranslations;
