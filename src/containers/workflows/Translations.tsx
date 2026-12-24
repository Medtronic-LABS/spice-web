import { useCallback, useEffect, useMemo, useState } from 'react';

import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import TextInput from '../../components/formFields/TextInput';
import Loader from '../../components/loader/Loader';
import Tabs from '../../components/tabs/Tabs';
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
 * UHIS-4043: with the builder off, the same DetailCard, tabs and CustomTable as the builder's Translations step.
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

/** Needs nothing from the page, so it is built once here rather than inside the component (SonarQube S6478). */
const whereCell = (row: ITranslationRow) => <span data-testid='translation-row'>{row.where}</span>;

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
    return <Loader isFullScreen={false} />;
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

  const translationCell = (row: ITranslationRow) =>
    editing?.key === row.key ? (
      <div className='d-flex flex-column gap-0dot25'>
        <TextInput
          name={`${languageName} for ${row.en}`}
          isShowLabel={false}
          required={false}
          removeErrorContainer={true}
          lang={language?.code}
          value={editing.value}
          autoFocus
          onChange={(e) => setEditing({ key: row.key, value: e.target.value })}
        />
        <div className='d-flex gap-0dot5'>
          <button type='button' className='btn primary-btn' disabled={saving} onClick={() => save(row, editing.value)}>
            Save
          </button>
          <button type='button' className='btn secondary-btn' disabled={saving} onClick={() => setEditing(undefined)}>
            Cancel
          </button>
        </div>
      </div>
    ) : (
      <TranslationValue
        value={row.bn}
        canEdit={canEdit}
        label={`Edit ${languageName} for ${row.en}`}
        addText={`Add ${languageName}`}
        onEdit={() => setEditing({ key: row.key, value: row.bn })}
      />
    );

  return (
    <div data-testid='translations'>
      <DetailCard header='Translations'>
        <>
          <p className='primary-title px-1dot25 pt-1 mb-0dot5' data-testid='coverage-summary'>
            {languageName} {summary.percent}%, {summary.done} done, {summary.missing} missing
          </p>
          <Tabs
            tabs={(['all', 'missing', 'done'] as Filter[]).map((f) => ({ key: f, label: FILTER_LABEL[f] }))}
            active={filter}
            onChange={setFilter}
            ariaLabel='Filter'
          />
          <CustomTable
            rowData={shown}
            rowIdKey='key'
            isEdit={false}
            isDelete={false}
            noDataText='No texts match.'
            columnsDef={[
              {
                id: 1,
                name: 'where',
                label: 'Where',
                width: '24%',
                cellFormatter: whereCell
              },
              { id: 2, name: 'type', label: 'Type', width: '12%' },
              { id: 3, name: 'en', label: 'English', width: '24%' },
              { id: 4, name: 'bn', label: languageName, width: '30%', cellFormatter: translationCell },
              {
                id: 5,
                name: 'done',
                label: 'Status',
                width: '10%',
                cellFormatter: (row: ITranslationRow) => (row.done ? 'Done' : 'Missing')
              }
            ]}
          />
        </>
      </DetailCard>
    </div>
  );
};

export default Translations;
