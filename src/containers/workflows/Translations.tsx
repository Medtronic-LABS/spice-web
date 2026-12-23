import { useCallback, useEffect, useMemo, useState } from 'react';

import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { loadForm, saveForm } from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../hooks/useSecondLanguage';
import BuilderTranslations from './BuilderTranslations';
import { buildTranslationRows, coverage, ITranslationRow, withTranslation } from './translationRows';
import { toastBuilderError } from './builderErrors';
import TranslationValue from './TranslationValue';

type Filter = 'all' | 'missing' | 'done';

const FILTER_LABEL: Record<Filter, string> = { all: 'All', missing: 'Missing', done: 'Done' };

/**
 * Step 3 of the workflow page (UHIS-3427): the second-language (culture table) coverage of every form of the workflow, with filters and inline edit.
 * An edit reads the form again, changes that one text and saves through the same API as the field editor, so the field set
 * and everything else in the form stay as they are.
 */
interface ITranslationsProps {
  formTypes: string[];
  /** The workflow being built: a versioned one shows and saves its draft (UHIS-3819). */
  workflowKey?: string;
  /** Called after a translation is saved. */
  onSaved?: () => void;
  /** False shows the texts read-only (UHIS-3824: no workflow.translate or workflow.edit). */
  canEdit?: boolean;
}

/** A versioned workflow (builder on) uses the server's texts and statuses (UHIS-3823); otherwise the screen is as before. */
const Translations = (props: ITranslationsProps): React.ReactElement =>
  props.workflowKey ? (
    <BuilderTranslations workflowKey={props.workflowKey} onSaved={props.onSaved} canEdit={props.canEdit} />
  ) : (
    <FormTranslations {...props} />
  );

const FormTranslations = ({
  formTypes,
  workflowKey,
  onSaved,
  canEdit = true
}: ITranslationsProps): React.ReactElement => {
  const [rows, setRows] = useState<ITranslationRow[] | undefined>();
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<{ key: string; value: string } | undefined>();
  const [saving, setSaving] = useState(false);
  const language = useSecondLanguage();
  const languageName = language?.name || NO_LANGUAGE_NAME;
  const formsKey = formTypes.join(',');

  const load = useCallback(
    () =>
      Promise.all(formTypes.map((formType) => loadForm(workflowKey, formType)))
        .then((responses) =>
          setRows(
            responses.flatMap(({ data }, i) =>
              buildTranslationRows(formTypes[i], JSON.parse(data.entity.formInput)?.formLayout || [])
            )
          )
        )
        .catch((e) =>
          toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORM_FETCH_ERROR))
        ),
    // eslint-disable-next-line
    [formsKey, workflowKey]
  );

  useEffect(() => {
    load();
  }, [load]);

  const summary = useMemo(() => coverage(rows || []), [rows]);
  if (!rows) {
    return <Loader />;
  }
  const shown = rows.filter((r) => filter === 'all' || (filter === 'done') === r.done);

  const save = async (row: ITranslationRow, value: string) => {
    setSaving(true);
    try {
      const { data } = await loadForm(workflowKey, row.formType);
      const layout = JSON.parse(data.entity.formInput)?.formLayout || [];
      await saveForm(
        workflowKey,
        row.formType,
        JSON.stringify({ time: Date.now(), formLayout: withTranslation(layout, row, value) })
      );
      toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.CLINICAL_FORM_SAVE_SUCCESS);
      setEditing(undefined);
      onSaved?.();
      await load();
    } catch (e) {
      toastBuilderError(e, APPCONSTANTS.CLINICAL_FORM_SAVE_ERROR);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid='translations'>
      <div className='d-flex align-items-center gap-3 mb-2'>
        <span data-testid='coverage-summary'>
          {languageName} {summary.percent}%, {summary.done} done, {summary.missing} missing
        </span>
        <span className='flex-grow-1' />
        <fieldset className='btn-group' aria-label='Filter'>
          {(['all', 'missing', 'done'] as Filter[]).map((f) => (
            <button
              key={f}
              type='button'
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {FILTER_LABEL[f]}
            </button>
          ))}
        </fieldset>
      </div>
      <div className='d-flex fw-bold border-bottom py-1 gap-3' data-testid='translations-header'>
        <span style={{ flex: 2 }}>Where</span>
        <span style={{ width: 110 }}>Type</span>
        <span style={{ flex: 2 }}>English</span>
        <span style={{ flex: 2 }}>{languageName}</span>
        <span style={{ width: 80 }}>Status</span>
      </div>
      {shown.map((row) => {
        const isEditing = editing?.key === row.key;
        return (
          <div
            key={row.key}
            className='d-flex gap-3 py-2 border-bottom align-items-start'
            data-testid='translation-row'
          >
            <span style={{ flex: 2, minWidth: 0 }}>{row.where}</span>
            <span style={{ width: 110 }}>{row.type}</span>
            <span style={{ flex: 2 }}>{row.en}</span>
            <span style={{ flex: 2 }}>
              {isEditing ? (
                <span className='d-flex gap-1'>
                  <input
                    className='form-control form-control-sm'
                    aria-label={`${languageName} for ${row.en}`}
                    lang={language?.code}
                    value={editing.value}
                    autoFocus
                    onChange={(e) => setEditing({ key: row.key, value: e.target.value })}
                  />
                  <button
                    type='button'
                    className='btn btn-sm btn-primary'
                    disabled={saving}
                    onClick={() => save(row, editing.value)}
                  >
                    Save
                  </button>
                  <button
                    type='button'
                    className='btn btn-sm btn-link'
                    disabled={saving}
                    onClick={() => setEditing(undefined)}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <TranslationValue
                  value={row.bn}
                  canEdit={canEdit}
                  label={`Edit ${languageName} for ${row.en}`}
                  addText={`Add ${languageName}`}
                  onEdit={() => setEditing({ key: row.key, value: row.bn })}
                />
              )}
            </span>
            <span style={{ width: 80 }}>{row.done ? 'Done' : 'Missing'}</span>
          </div>
        );
      })}
    </div>
  );
};

export default Translations;
